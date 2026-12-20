// Regression tests for the one-click setup path behind the chip's % button.
//
// Field requirement: clicking the percentage button must fix whatever is wrong
// without the user typing anything — install the CLI when it is missing, then
// sign in; or just sign in when the session merely expired.
//
// `lib/index.js` / `lib/client.js` are the shipped artifacts. Build first.

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const host = readFileSync(join(ROOT, 'lib/index.js'), 'utf8')
const client = readFileSync(join(ROOT, 'lib/client.js'), 'utf8')

function extractFunction(source, name) {
  const start = source.indexOf(`function ${name}(`)
  if (start < 0) throw new Error(`bundle omits ${name}`)
  const open = source.indexOf('{', start)
  let depth = 0
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1
    else if (source[i] === '}') {
      depth -= 1
      if (depth === 0) return source.slice(start, i + 1)
    }
  }
  throw new Error(`unbalanced braces while extracting ${name}`)
}

const setupScript = new Function(`${extractFunction(host, 'setupScript')}
  return setupScript`)()

const LOGIN = 'bl auth login --oauth --console-site international'

test('a missing CLI installs first, then signs in', () => {
  const script = setupScript(false)
  assert.match(script, /npm install -g bailian-cli/)
  // The launcher is only created when install scripts are allowed.
  assert.match(script, /--allow-scripts=bailian-cli/)
  assert.ok(script.includes(LOGIN), 'the install must be followed by the login')
  // A failed install must not fall through to a login that cannot work.
  assert.match(script, /&&/)
})

test('an installed CLI only signs in', () => {
  assert.equal(setupScript(true), LOGIN)
})

test('the chip is clickable when the CLI is missing, not just on expiry', () => {
  assert.match(client, /bl CLI not found/)
  assert.match(client, /bl session expired/)
})

test('the host probes before choosing install vs sign-in', () => {
  assert.match(host, /blAvailable/)
  assert.match(host, /manualLogin\(installed\)/)
})