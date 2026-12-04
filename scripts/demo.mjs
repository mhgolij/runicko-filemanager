import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL('../demo/main.jsx', import.meta.url))],
  bundle: true,
  write: false,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
})
const css = await readFile(new URL('../dist/styles.css', import.meta.url))
const html = `<!doctype html>
<html lang="fa"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Runicko File Manager Demo</title><link rel="stylesheet" href="/styles.css">
<style>
body { margin: 0; background: #f7f8fb; color: #172033; font-family: system-ui, sans-serif; }
main { max-width: 72rem; margin: 2rem auto; padding: 1rem; background: white; border-radius: 0.75rem; }
header { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1rem; }
header h1 { margin: 0; flex: 1; font-size: 1.25rem; }
header button { padding: 0.4rem 0.75rem; cursor: pointer; }
</style><div id="root"></div><script src="/app.js" defer></script></html>`
const files = new Map([
  ['/', ['text/html; charset=utf-8', html]],
  ['/styles.css', ['text/css; charset=utf-8', css]],
  ['/app.js', ['text/javascript; charset=utf-8', outputFiles[0].contents]],
])

createServer((request, response) => {
  const resource = files.get(request.url)
  if (!resource) {
    response.writeHead(404).end()
    return
  }
  response.writeHead(200, { 'Content-Type': resource[0] }).end(resource[1])
}).listen(Number(process.env.RFM_DEMO_PORT ?? 4317), '127.0.0.1', function () {
  console.log(`http://127.0.0.1:${this.address().port}`)
})
