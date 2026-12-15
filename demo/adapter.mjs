import { makeZip } from './zip.mjs'

const normalize = (path = '') => '/' + path.split('/').filter(Boolean).join('/')
const nameOf = (path) => path.split('/').at(-1)
const parentOf = (path) => normalize(path.slice(0, path.lastIndexOf('/')))
const join = (parent, name) => normalize(parent + '/' + name)
const now = () => Math.floor(Date.now() / 1000)
const pageSize = 12

function validName(name) {
  if (!name || name === '.' || name === '..' || /[/\\\0]/.test(name)) {
    throw new Error('Invalid file name')
  }
  return name
}

function record(blob = null) {
  return { blob, time: now(), url: blob && URL.createObjectURL(blob) }
}

function toItem(path, { blob, time, url }) {
  return {
    name: nameOf(path),
    path: path.slice(1),
    url: url ?? path,
    time,
    icon: blob ? 'file' : 'folder',
    is_file: Boolean(blob),
    is_image: Boolean(blob?.type.startsWith('image/')),
    mimeType: blob?.type,
    sizeBytes: blob?.size,
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function createDemoAdapter() {
  const entries = new Map([
    ['/Documents', record()],
    ['/Documents/Welcome.txt', record(new Blob(['Welcome to the file manager demo.'], { type: 'text/plain' }))],
    ['/Pictures', record()],
    ['/Pictures/Sample.png', record(new Blob([
      Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/iWQAAAAASUVORK5CYII='), (byte) => byte.charCodeAt(0)),
    ], { type: 'image/png' }))],
  ])
  const deleted = new Map()

  const subtree = (path) => [...entries].filter(([key]) => key === path || key.startsWith(path + '/'))
  const remove = (tree) => tree.forEach(([key]) => entries.delete(key))
  const put = (tree, source, destination) => {
    tree.forEach(([key, value]) => entries.set(destination + key.slice(source.length), value))
  }
  const ensureDirectory = (path) => {
    if (path !== '/' && entries.get(path)?.blob !== null) throw new Error('Folder does not exist')
  }
  const available = (path, conflict) => {
    if (!entries.has(path)) return path
    if (conflict === 'skip') return null
    if (conflict === 'replace') {
      remove(subtree(path))
      return path
    }
    const split = path.lastIndexOf('.')
    const extension = split > path.lastIndexOf('/') + 1 ? path.slice(split) : ''
    const base = extension ? path.slice(0, split) : path
    let index = 2
    while (entries.has(base + ' (' + index + ')' + extension)) index++
    return base + ' (' + index + ')' + extension
  }
  const relocate = (source, target, conflict, move) => {
    const tree = subtree(source)
    if (!tree.length) throw new Error('Item does not exist')
    if (source === target && move) return
    if (target.startsWith(source + '/')) throw new Error('Choose a destination outside the source folder')
    if (conflict === 'replace' && (source === target || source.startsWith(target + '/'))) {
      throw new Error('Choose a different destination or conflict policy')
    }
    const destination = available(target, conflict)
    if (!destination) return
    if (move) remove(tree)
    put(tree, source, destination)
  }
  const matching = (type, item) => type !== 'image' || item.is_image || !item.is_file

  return {
    uploadCapabilities: { cancel: true, conflict: true, perFile: true },

    async fetchLfmItems({ type, workingDir, keyword = '', sort, view = 'grid', page = 1 }) {
      const directory = normalize(workingDir)
      const items = [...entries]
        .filter(([path]) => parentOf(path) === directory)
        .map(([path, value]) => toItem(path, value))
        .filter((item) => matching(type, item) && item.name.toLowerCase().includes(keyword.toLowerCase()))
        .sort((a, b) => sort === 'time' ? b.time - a.time : a.name.localeCompare(b.name))
      return {
        items: items.slice((page - 1) * pageSize, page * pageSize),
        paginator: { current_page: page, total: items.length, per_page: pageSize },
        display: view,
        working_dir: directory,
      }
    },

    async uploadLfmFiles({ workingDir, files, onProgress, signal, conflict }) {
      const directory = normalize(workingDir)
      ensureDirectory(directory)
      for (let percent = 0; percent < 100; percent += 20) {
        signal?.throwIfAborted()
        onProgress?.(percent)
        await delay(100)
      }
      signal?.throwIfAborted()
      const uploaded = []
      for (const file of files) {
        const path = available(join(directory, validName(file.name)), conflict)
        if (!path) continue
        const value = record(file)
        entries.set(path, value)
        uploaded.push(toItem(path, value))
      }
      onProgress?.(100)
      return uploaded
    },

    async createLfmFolder({ workingDir, name }) {
      const directory = normalize(workingDir)
      ensureDirectory(directory)
      const path = join(directory, validName(name))
      if (entries.has(path)) throw new Error('This name already exists')
      entries.set(path, record())
    },

    async renameLfmItem({ workingDir, file, newName }) {
      const source = join(workingDir, validName(file))
      const target = join(workingDir, validName(newName))
      if (source !== target && entries.has(target)) throw new Error('This name already exists')
      relocate(source, target, 'skip', true)
    },

    async moveLfmItems({ workingDir, goToFolder, items }) {
      const destination = normalize(goToFolder)
      ensureDirectory(destination)
      for (const name of items) relocate(join(workingDir, validName(name)), join(destination, name), 'skip', true)
    },

    async copyLfmItems({ workingDir, destination, items, conflict }) {
      const folder = normalize(destination)
      ensureDirectory(folder)
      for (const { name } of items) relocate(join(workingDir, validName(name)), join(folder, name), conflict, false)
    },

    async deleteLfmItems({ workingDir, items }) {
      for (const name of items) {
        const path = join(workingDir, validName(name))
        const tree = subtree(path)
        if (!tree.length) continue
        deleted.set(crypto.randomUUID(), { path, tree, deletedAt: now() })
        remove(tree)
      }
    },

    trash: {
      async list({ type }) {
        return [...deleted].map(([id, { path, tree, deletedAt }]) => ({
          id, item: toItem(path, tree[0][1]), workingDir: parentOf(path), deletedAt,
        })).filter(({ item }) => matching(type, item))
      },
      async restore({ id, conflict }) {
        const entry = deleted.get(id)
        if (!entry) throw new Error('Item is no longer in trash')
        ensureDirectory(parentOf(entry.path))
        const target = available(entry.path, conflict)
        if (!target) return
        put(entry.tree, entry.path, target)
        deleted.delete(id)
      },
    },

    async searchLfmItems(criteria) {
      const directory = normalize(criteria.workingDir)
      const results = [...entries]
        .filter(([path]) => criteria.recursive
          ? path.startsWith(directory === '/' ? '/' : directory + '/')
          : parentOf(path) === directory)
        .map(([path, value]) => ({ workingDir: parentOf(path), item: toItem(path, value) }))
        .filter(({ item }) => {
          if (!matching(criteria.type, item) || !item.name.toLowerCase().includes(criteria.keyword.toLowerCase())) return false
          const kindMatches = {
            file: item.is_file,
            folder: !item.is_file,
            image: item.is_image,
            pdf: item.mimeType === 'application/pdf',
          }
          if (criteria.kind && !kindMatches[criteria.kind]) return false
          if ((criteria.minBytes != null || criteria.maxBytes != null) && item.sizeBytes == null) return false
          return (item.sizeBytes ?? 0) >= (criteria.minBytes ?? 0) &&
            (item.sizeBytes ?? 0) <= (criteria.maxBytes ?? Infinity) &&
            item.time >= (criteria.modifiedAfter ?? 0) && item.time <= (criteria.modifiedBefore ?? Infinity)
        })
      return {
        results: results.slice((criteria.page - 1) * pageSize, criteria.page * pageSize),
        hasMore: results.length > criteria.page * pageSize,
      }
    },

    async downloadLfmItems({ workingDir, items }) {
      if (items.length === 1 && items[0].is_file) {
        return { filename: items[0].name, url: items[0].url }
      }
      const zipEntries = items.flatMap(({ name }) => {
        const source = join(workingDir, validName(name))
        return subtree(source).map(([path, value]) => [
          name + path.slice(source.length) + (value.blob ? '' : '/'), value.blob,
        ])
      })
      const url = URL.createObjectURL(await makeZip(zipEntries))
      const timer = setTimeout(() => URL.revokeObjectURL(url), 60_000)
      timer.unref?.()
      return { filename: 'files.zip', url }
    },

    async fetchDiskUsage() {
      // Illustrative 100 MB quota for the demo.
      return { totalBytes: 100_000_000, usedBytes: [...entries.values()].reduce((total, { blob }) => total + (blob?.size ?? 0), 0) }
    },
  }
}
