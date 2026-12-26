// Runs the real back end on a throwaway copy of the site. Needs PHP 8.1 or newer.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach, test } from 'node:test'

const root = mkdtempSync(join(tmpdir(), 'purpletech-'))
const web = join(root, 'public_html')
const csv = join(root, 'purpletech-enquiries/enquiries.csv')

const good = { name: 'Asha Rao', organization: 'Sample College', email: 'asha@example.com', phone: '+91 98765 43210', about: 'ERP Software', message: 'Two campuses.\nनमस्ते' }
let php, url, mails, mailServer, mailPort, refuse

const freePort = () => new Promise((done) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)) }) })
const post = (body, headers = {}) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })
const configure = (extra = '') => writeFileSync(join(root, 'purpletech-config.php'), `<?php return ['to' => 'team@example.com', 'smtp' => ['host' => 'tcp://127.0.0.1', 'port' => ${mailPort}, 'user' => 'u', 'password' => 'p'], ${extra}];`)

before(async () => {
  mkdirSync(web)
  cpSync('public/api', join(web, 'api'), { recursive: true })
  // A small mail server that keeps what it receives.
  mailServer = createServer((socket) => {
    let data = null, step = 0
    socket.write('220 test\r\n')
    socket.on('error', () => {})
    let buffer = ''
    socket.on('data', (chunk) => {
      buffer += chunk
      for (let end; (end = buffer.indexOf('\r\n')) >= 0;) {
        const line = buffer.slice(0, end)
        buffer = buffer.slice(end + 2)
        if (data !== null) {
          if (line === '.') { mails.push(data); data = null; socket.write('250 ok\r\n') } else data += `${line}\n`
        } else if (line.startsWith('EHLO')) socket.write('250-test\r\n250 AUTH LOGIN\r\n')
        else if (line === 'AUTH LOGIN') { step = 1; socket.write('334 user\r\n') }
        else if (step === 1) { step = 2; socket.write('334 password\r\n') }
        else if (step === 2) { step = 0; socket.write(refuse ? '535 no\r\n' : '235 ok\r\n') }
        else if (line === 'DATA') { data = ''; socket.write('354 go\r\n') }
        else if (line === 'QUIT') socket.end('221 bye\r\n')
        else socket.write('250 ok\r\n')
      }
    })
  })
  await new Promise((done) => mailServer.listen(0, '127.0.0.1', done))
  mailPort = mailServer.address().port
  const port = await freePort()
  url = `http://127.0.0.1:${port}/api/enquiry.php`
  php = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', web], { stdio: 'ignore' })
  for (let i = 0; i < 50; i++) { try { await fetch(url); break } catch { await new Promise((r) => setTimeout(r, 100)) } }
})
beforeEach(() => { mails = []; refuse = false; rmSync(join(root, 'purpletech-enquiries'), { recursive: true, force: true }); configure() })
after(() => { php.kill(); mailServer.close(); rmSync(root, { recursive: true, force: true }) })

test('a good enquiry is saved and emailed', async () => {
  const res = await post(good)
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true })
  const saved = readFileSync(csv, 'utf8')
  for (const part of ['Asha Rao', 'Sample College', 'asha@example.com', 'ERP Software', 'नमस्ते']) assert.ok(saved.includes(part), part)
  assert.equal(mails.length, 1)
  assert.match(mails[0], /^To: team@example.com$/m)
  assert.match(mails[0], /^Reply-To: asha@example.com$/m)
  assert.ok(Buffer.from(mails[0].split('\n\n')[1], 'base64').toString().includes('Two campuses.\nनमस्ते'))
})

test('a phone number alone is enough, and so is an email address alone', async () => {
  assert.equal((await post({ ...good, email: '' })).status, 200)
  assert.equal((await post({ ...good, phone: '' })).status, 200)
})

test('mistakes are named field by field and nothing is saved', async () => {
  const cases = [[{ name: ' ' }, 'name'], [{ email: '', phone: '' }, 'email'], [{ email: 'asha@' }, 'email'], [{ phone: 'call me' }, 'phone']]
  for (const [change, field] of cases) {
    const res = await post({ ...good, ...change })
    assert.equal(res.status, 422)
    assert.deepEqual(Object.keys((await res.json()).errors), [field])
  }
  assert.ok(!existsSync(csv))
  assert.equal(mails.length, 0)
})

test('the enquiry is kept when the email cannot be sent', async () => {
  refuse = true
  assert.equal((await post(good)).status, 200)
  assert.ok(readFileSync(csv, 'utf8').includes('Asha Rao'))
})

test('it says so when the enquiry can neither be saved nor sent', async () => {
  refuse = true
  configure("'folder' => '/dev/null/x'")
  assert.equal((await post(good)).status, 500)
})

test('extra email headers and spreadsheet formulas are made harmless', async () => {
  await post({ ...good, name: 'A\r\nBcc: other@example.com', message: '=1+1' })
  assert.doesNotMatch(mails[0], /^Bcc:/m)
  assert.ok(readFileSync(csv, 'utf8').includes("'=1+1"))
  assert.equal((await post({ ...good, email: 'a@example.com\r\nBcc: b@example.com' })).status, 422)
})

test('programs, other sites and wrong requests are turned away', async () => {
  assert.equal((await post({ ...good, website: 'spam' })).status, 200)
  assert.ok(!existsSync(csv))
  assert.equal((await post(good, { 'Sec-Fetch-Site': 'cross-site' })).status, 403)
  assert.equal((await post('not json')).status, 400)
  assert.equal((await fetch(url)).status, 405)
})

test('one visitor cannot flood the inbox', async () => {
  configure("'per_hour' => 2")
  assert.deepEqual([await post(good), await post(good), await post(good)].map((r) => r.status), [200, 200, 429])
  assert.equal(mails.length, 2)
})
