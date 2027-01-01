import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname } from 'node:path'

// Keep the explorer's relative URLs intact under the repository subdirectory.
const files = [
  'index.html',
  'explorer.js',
  'dist/index.js',
  'dist/colour.js',
  'data/wada.json',
  'data/LICENSE.md'
]

rmSync('_site', { recursive: true, force: true })
for (const file of files) {
  const destination = '_site/' + file
  mkdirSync(dirname(destination), { recursive: true })
  copyFileSync(file, destination)
}
