import assert from 'node:assert/strict'
import test from 'node:test'
import { createDemoAdapter } from './adapter.mjs'

const root = { type: 'file', disk: 'demo', workingDir: '/' }
const documents = { ...root, workingDir: '/Documents' }

test('copy with conflicts, delete, and restore preserve the original copy', async () => {
  const adapter = createDemoAdapter()
  const [item] = (await adapter.fetchItems(documents)).items
  const input = { ...documents, items: [item], destination: '/Documents' }
  await adapter.copyItems({ ...input, conflict: 'skip' })
  assert.equal((await adapter.fetchItems(documents)).items.length, 1)
  await adapter.copyItems({ ...input, conflict: 'keepBoth' })
  await adapter.deleteItems({ ...documents, items: [item.name] })
  const [entry] = await adapter.trash.list(root)
  assert.equal(entry.workingDir, '/Documents')
  await adapter.trash.restore({ ...root, id: entry.id, conflict: 'keepBoth' })
  assert.deepEqual(await adapter.trash.list(root), [])
  assert.deepEqual((await adapter.fetchItems(documents)).items.map(({ name }) => name).sort(), [
    'Welcome (2).txt', 'Welcome.txt',
  ])
})

test('search respects recursion and file filters', async () => {
  const adapter = createDemoAdapter()
  const criteria = { ...root, keyword: 'welcome', kind: 'file', page: 1, minBytes: 1 }
  assert.deepEqual((await adapter.searchItems({ ...criteria, recursive: false })).results, [])
  const { results } = await adapter.searchItems({ ...criteria, recursive: true })
  assert.equal(results[0].item.name, 'Welcome.txt')
  assert.equal(results[0].workingDir, '/Documents')
  assert.deepEqual((await adapter.searchItems({ ...criteria, minBytes: 100, recursive: true })).results, [])
})

test('single download returns file contents and group download builds a ZIP', async () => {
  const adapter = createDemoAdapter()
  const [item] = (await adapter.fetchItems(documents)).items
  const single = await adapter.downloadItems({ ...documents, items: [item] })
  assert.match(await (await fetch(single.url)).text(), /^Welcome/)
  const { items } = await adapter.fetchItems(root)
  const archive = await adapter.downloadItems({ ...root, items })
  assert.equal(archive.filename, 'files.zip')
  const bytes = new Uint8Array(await (await fetch(archive.url)).arrayBuffer())
  assert.equal(new DataView(bytes.buffer).getUint32(0, true), 0x04034b50)
  assert.match(new TextDecoder().decode(bytes), /Documents\/Welcome\.txt/)
  URL.revokeObjectURL(archive.url)
})

test('abort prevents committing the current file and supports retry', async () => {
  const adapter = createDemoAdapter()
  const controller = new AbortController()
  const file = new File(['data'], 'retry.txt', { type: 'text/plain' })
  const input = { ...root, files: [file], conflict: 'keepBoth' }
  await assert.rejects(adapter.uploadFiles({
    ...input,
    signal: controller.signal,
    onProgress: () => controller.abort(),
  }), { name: 'AbortError' })
  assert.deepEqual((await adapter.fetchItems({ ...root, keyword: 'retry' })).items, [])
  await adapter.uploadFiles(input)
  assert.equal((await adapter.fetchItems({ ...root, keyword: 'retry' })).items[0].name, 'retry.txt')
})
