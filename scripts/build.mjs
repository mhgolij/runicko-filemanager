import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { compile } from '@tailwindcss/node'
import { Scanner } from '@tailwindcss/oxide'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8')
const compiler = await compile(source, { base: root, onDependency() {} })
const scanner = new Scanner({ sources: [{ base: root, pattern: 'src/**/*.{ts,tsx}', negated: false }] })

await mkdir(new URL('../dist/', import.meta.url), { recursive: true })
await writeFile(
  new URL('../dist/styles.css', import.meta.url),
  compiler.build(scanner.scan())
    .replace(/^(  )(\.[^\r\n]+)( \{)$/gm, '$1:where(:scope, :scope *)$2$3')
    .replaceAll(':root, :host', '.react-file-manager')
    .replaceAll('--tw-', '--rfm-tw-')
    .replaceAll('@layer properties', '@layer rfm-properties')
    .replaceAll('*, ::before, ::after, ::backdrop {', ':where(.react-file-manager, .react-file-manager *), :where(.react-file-manager, .react-file-manager *)::before, :where(.react-file-manager, .react-file-manager *)::after {')
    .replace(/(@keyframes |animation: )(enter|exit)\b/g, '$1rfm-$2')
    .replace(/(@keyframes |--animate-pulse: )pulse\b/g, '$1rfm-pulse'),
)

await writeFile(new URL('../dist/styles.css.d.ts', import.meta.url), 'export {}\n')

await build({
  absWorkingDir: root,
  entryPoints: ['src/config/messages.ts'],
  outfile: 'dist/config/messages.js',
  bundle: true,
  packages: 'external',
  format: 'esm',
  target: 'es2022',
  logLevel: 'warning',
})
