// Regression tests for the `bl` CLI bootstrap in the host half.
//
// Two field failures this guards:
//   1. "bl CLI not found" while `bl` worked fine in the user's own terminal —
//      the desktop app inherits a different PATH than a shell, so a global
//      install in %APPDATA%\npm was invisible to the spawn.
//   2. The CLI's login command moved: 2.25 documents `--oauth` as the
//      recommended flow, with `--console` kept as a compatible alias.
//
// `lib/index.js` is the shipped host artifact. Run `pnpm run build` first.

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const host = readFileSync(join(ROOT, 'lib/index.js'), 'utf8')

test('a bare bl lookup falls back to known npm install locations', () => {
  // The resolver probes the paths a global install can land in when the host's
  // PATH does not carry them: the npm prefix (built from %APPDATA% at runtime),
  // the local node bin directory, and a user-controlled override.
  assert.match(host, /function blCandidates/, 'must probe install locations')
  assert.match(host, /hermes/, 'must know the local node bin directory')
  assert.match(host, /\$\{appData\}/, 'must derive the npm global prefix from the environment')
  assert.match(host, /DSH_BALANCE_BL/)
})

test('the login command uses the 2.x oauth flow with the intl site', () => {
  assert.match(host, /bl auth login --oauth --console-site international/)
})

test('an expired session reads as a click-to-sign-in note, not a shell lesson', () => {
  assert.match(host, /bl session expired/)
})