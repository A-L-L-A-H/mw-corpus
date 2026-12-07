#!/usr/bin/env node
// apps/web is an independent bun project and is excluded from the root
// workspace ("!apps/web" in root workspace config), so a root `bun install`
// never provides `next`. A frozen install must run inside apps/web; this
// script detects an incomplete tree and repairs it. `--check` is read-only.
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, resolve } from 'node:path'

const checkOnly = process.argv.includes('--check')
const webDir = resolve(process.cwd(), 'apps', 'web')

if (!existsSync(join(webDir, 'package.json'))) {
  console.error('apps/web/package.json is missing: run this script from the repository root.')
  process.exit(2)
}

/** Everything that a usable apps/web install must contain, with the reason it matters. */
function problems() {
  const found = []
  if (!existsSync(join(webDir, 'bun.lock')))
    found.push('apps/web/bun.lock is absent, so the frozen web install has no lockfile')
  if (!existsSync(join(webDir, 'node_modules', 'next', 'package.json')))
    found.push('node_modules/next/package.json is absent, so the next binary does not exist')
  else if (!['next', 'next.cmd', 'next.exe', 'next.bunx'].some(shim => existsSync(join(webDir, 'node_modules', '.bin', shim))))
    found.push('node_modules/.bin/next is absent, so the shell cannot find the next command')
  return found
}

function explain(found, reason) {
  const lines = [reason, ...found.map(item => '  - ' + item), '',
    'apps/web is excluded from the root workspace, so a root `bun install` never installs it.',
    'The install must be run inside apps/web and must run to completion:',
    '',
    '  cd apps/web',
    '  bun install --frozen-lockfile',
    '']
  console.error(lines.join('\n'))
}

const initial = problems()
if (!initial.length) process.exit(0)
if (checkOnly) {
  explain(initial, 'apps/web dependencies are missing or incomplete:')
  process.exit(1)
}

explain(initial, 'apps/web dependencies are missing or incomplete; installing them now:')
const install = spawnSync('bun install --frozen-lockfile', { cwd: webDir, stdio: 'inherit', shell: true })
if (install.error || install.status !== 0) {
  console.error(`\nbun install failed inside apps/web (${install.error?.message ?? 'exit ' + install.status}).`)
  process.exit(1)
}

const remaining = problems()
if (remaining.length) {
  explain(remaining, 'bun install completed but apps/web is still incomplete:')
  process.exit(1)
}
