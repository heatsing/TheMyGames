import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'

const php = spawnSync('php', ['-v'])
const skip = php.error?.code === 'ENOENT' && !process.env.GITHUB_ACTIONS
  ? 'PHP CLI unavailable locally. The release workflow runs this integration test.' : false

test('Feedback is validated, stored once, and managed through a private inbox', { skip, timeout: 20000 }, async t => {
  assert.equal(php.status, 0, 'The release job needs PHP CLI')
  const root = mkdtempSync(join(tmpdir(), 'tmg-feedback-'))
  const web = join(root, 'www')
  let child
  t.after(async () => {
    if (child?.pid && child.exitCode === null && child.signalCode === null) {
      const closed = once(child, 'close')
      child.kill()
      await closed
    }
    rmSync(root, { recursive: true, force: true })
  })

  // Use the actual build, but keep the generated key and submissions away from it.
  cpSync(new URL('../dist/', import.meta.url), web, { recursive: true })
  const socket = createServer().listen(0, '127.0.0.1')
  await once(socket, 'listening')
  const address = '127.0.0.1:' + socket.address().port
  await new Promise(resolve => socket.close(resolve))
  child = spawn('php', ['-S', address, '-t', web], { cwd: root, stdio: ['ignore', 'ignore', 'pipe'] })
  let logs = ''
  child.stderr.setEncoding('utf8').on('data', s => { logs += s })
  const origin = 'https://themygames.com'
  const request = (path, options = {}) => fetch('http://' + address + path, {
    ...options, redirect: 'manual', signal: AbortSignal.timeout(3500)
  })
  let ready
  for (let i = 0; i < 100 && child.exitCode === null; i++) {
    try { ready = await request('/feedback.php'); break } catch { await delay(30) }
  }
  assert.equal(ready?.status, 405, 'Expected a POST-only PHP handler. ' + logs)

  const first = {
    id: randomBytes(16).toString('hex'), category: 'bug', game: 'wok-star',
    message: '厨房反馈 <manual> & menu', website: ''
  }
  const submit = (data, source = origin) => request('/feedback.php', {
    method: 'POST', body: JSON.stringify(data),
    headers: { origin: source, 'content-type': 'application/json' }
  })
  assert.equal((await submit(first, 'https://example.org')).status, 403)
  for (const invalid of [{ message: '    a   ' }, { message: 'x'.repeat(1501) }, { website: 'filled' },
    { category: 'unknown' }, { game: 'the-interview' }, { id: 'bad' }]) {
    assert.equal((await submit({ ...first, ...invalid })).status, 400)
  }
  const response = await submit(first)
  assert.equal(response.status, 201)
  const { ok, reference } = await response.json()
  assert.equal(ok, true)
  assert.match(reference, /^TM-[0-9A-F]{16}$/)
  const retry = await submit(first)
  assert.equal(retry.status, 200)
  assert.equal((await retry.json()).reference, reference)
  assert.equal((await submit({ ...first, message: 'A different submission' })).status, 409)

  const data = join(root, 'themygames-private')
  const ticket = () => JSON.parse(readFileSync(join(data, reference + '.json'), 'utf8'))
  assert.equal(ticket().message, first.message)
  assert.equal(ticket().status, 'new')
  const key = readFileSync(join(data, 'inbox-key.txt'), 'utf8').trim()
  assert.ok(key.length > 0)
  const inbox = (cookie = '', form) => request('/feedback-inbox.php', {
    method: form ? 'POST' : 'GET', headers: { origin, cookie },
    body: form ? new URLSearchParams(form) : undefined
  })
  const guest = await inbox()
  assert.equal(guest.status, 200)
  const login = await guest.text()
  assert.ok(!login.includes(reference) && !login.includes(first.message) && !login.includes(key))
  const loginResponse = await inbox('', { key })
  assert.equal(loginResponse.status, 303)
  // Pass the Secure cookie directly to the isolated loopback server.
  const cookie = loginResponse.headers.getSetCookie().map(s => s.split(';')[0]).join('; ')
  assert.ok(cookie)
  const page = await (await inbox(cookie)).text()
  assert.ok(page.includes(reference))
  assert.equal(page.split('厨房反馈 &lt;manual&gt; &amp; menu').length, 2, 'Exactly one escaped submission')
  assert.ok(!page.includes(first.message) && !page.includes(key))
  const csrf = page.match(/name="csrf"\s+value="([^"]+)"/)?.[1]
  assert.ok(csrf)
  const edit = { action: 'status', reference, status: 'resolved' }
  assert.equal((await inbox(cookie, edit)).status, 403)
  assert.equal(ticket().status, 'new')
  assert.equal((await inbox(cookie, { ...edit, csrf })).status, 303)
  assert.equal(ticket().status, 'resolved')
  assert.ok(!(await (await inbox()).text()).includes(reference))

  // Retrying the same request must not consume a second submission.
  for (const [i, category] of ['idea', 'improvement', 'other', 'bug', 'idea'].entries()) {
    const id = randomBytes(16).toString('hex')
    const message = i === 0 ? '反馈'.repeat(750) : 'Website comment ' + id
    const sent = await submit({ ...first, id, category, game: 'site', message })
    assert.equal(sent.status, i < 4 ? 201 : 429)
  }
})
