import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const stable = /^v(\d+)\.(\d+)\.(\d+)$/
const latest = git('tag', '--merged', 'HEAD', '--sort=-version:refname')
  .split('\n').find(tag => stable.test(tag))
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
if (!stable.test('v' + version)) throw new Error('Expected a stable package version')

function nextVersion() {
  if (!latest) return version
  // A retry after a registry failure must reuse this commit's release.
  if (git('rev-list', '-1', latest) === git('rev-parse', 'HEAD')) return latest.slice(1)

  const [major, minor, patch] = latest.slice(1).split('.').map(Number)
  const [a, b, c] = version.split('.').map(Number)
  if (a > major || (a === major && (b > minor || (b === minor && c > patch)))) {
    return version
  }
  return `${major}.${minor}.${patch + 1}`
}

console.log(nextVersion())
