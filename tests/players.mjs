import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { games } from '../src/catalog.mjs'

test('player totals count each browser once per game and keep private records outside the site', async t => {
  const root = mkdtempSync(join(tmpdir(), 'tmg-players-'))
  const web = join(root, 'public_html')
  let server
  t.after(async () => {
    if (server?.kill()) await once(server, 'exit')
    rmSync(root, { recursive: true, force: true })
  })
  mkdirSync(web)
  const files = ['feedback-store.php', 'player-games.json', 'players.php']
  for (const file of files) copyFileSync(new URL('../dist/' + file, import.meta.url), join(web, file))

  server = spawn('php', ['-S', '127.0.0.1:0', '-t', web], { stdio: ['ignore', 'ignore', 'pipe'] })
  const url = await new Promise((resolve, reject) => {
    let log = ''
    const timer = setTimeout(() => reject(new Error('PHP startup timeout: ' + log)), 5000).unref()
    server.once('error', reject)
    server.once('exit', () => reject(new Error(log)))
    function ready(chunk) {
      log += chunk
      const match = log.match(/http:\/\/127\.0\.0\.1:\d+(?=\))/)
      if (match) {
        server.stderr.off('data', ready)
        clearTimeout(timer)
        resolve(match[0] + '/players.php')
      }
    }
    server.stderr.on('data', ready)
  })

  const totals = async () => {
    const r = await fetch(url)
    assert.equal(r.status, 200)
    assert.match(r.headers.get('cache-control'), /no-store/)
    return (await r.json()).counts
  }
  const post = async (id, token, status = 200, origin = 'https://themygames.com') => {
    const r = await fetch(url, {
      method: 'POST', headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify({ id, token })
    })
    assert.equal(r.status, status)
    return (await r.json()).counts
  }

  const expected = Object.fromEntries(games.map(({ i }) => [i, 0]))
  assert.deepEqual(await totals(), expected)
  const token = 'a'.repeat(32)
  await post(4, token, 400) // retired game
  await post(0, 'invalid', 400)
  await post(0, token, 403, 'https://example.org')
  assert.deepEqual(await totals(), expected)
  assert.deepEqual(await post(0, token), { 0: 1 })
  assert.deepEqual(await post(0, token), { 0: 1 })
  assert.deepEqual(await post(1, token), { 1: 1 })
  assert.deepEqual(await post(0, 'b'.repeat(32)), { 0: 2 })
  assert.deepEqual(await totals(), { ...expected, 0: 2, 1: 1 })
  assert.deepEqual(readdirSync(web).sort(), files)
  const records = readFileSync(join(root, 'themygames-private', 'players-0.log'), 'utf8')
  assert.ok(records.length > 0 && !records.includes(token))
})
