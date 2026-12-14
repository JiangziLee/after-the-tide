// Publish a standalone web page and a small offline ZIP with no external services at runtime.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const put = (cmd, input) => execFileSync('git', cmd, { input, encoding: 'utf8' }).trim()
const remote = 'origin'
const ref = 'refs/heads/gh-pages'
const source = git('rev-parse', 'HEAD')
if (git('status', '--porcelain')) throw Error('Commit or set aside local changes before publishing.')
if (git('ls-remote', remote, 'refs/heads/main').split(/\s/)[0] !== source) {
  throw Error('Publish the source commit to origin/main first.')
}
const parent = []
if (git('ls-remote', remote, ref)) {
  git('fetch', '--no-tags', remote, ref)
  parent.push('-p', git('rev-parse', 'FETCH_HEAD'))
}
const cwd = 'dist-last-ferry'
const page = readFileSync(cwd + '/Last-Ferry.html')
const zip = execFileSync('zip', ['-qX', '-', 'Last-Ferry.html', 'THREE-LICENSE.txt'], { cwd })
const files = {
  '.nojekyll': '',
  'index.html': page,
  'Last-Ferry.zip': zip,
  'THREE-LICENSE.txt': readFileSync(cwd + '/THREE-LICENSE.txt'),
}
const tree = put(
  ['mktree'],
  Object.entries(files)
    .map(
      ([name, body]) =>
        '100644 blob ' + put(['hash-object', '-w', '--stdin'], body) + '\t' + name + '\n',
    )
    .join(''),
)
if (parent.length && git('rev-parse', parent[1] + '^{tree}') === tree) {
  console.log('This build is already published.')
} else {
  const commit = git('commit-tree', tree, ...parent, '-m', 'Publish Last Ferry from ' + source)
  git('push', remote, commit + ':' + ref)
  console.log('Uploaded Pages build ' + commit)
}
