import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'

const compose = (...args) => execFileSync('docker', [
  'compose', '-p', 'edupath-test', '-f', 'compose.yaml', '-f', 'tests/compose.test.yaml', ...args,
], { encoding: 'utf8' }).trim()
const address = compose('port', 'web', '80')
assert.equal(address, '127.0.0.1:18080', 'Periksa port web proyek edupath-test')
const base = 'http://' + address + '/api/'
const email = 'flow-' + randomUUID() + '@example.test'
const password = randomUUID()
let cookie = ''

async function request(path, method = 'GET', body, status = 200) {
  const res = await fetch(base + path, {
    method,
    headers: { cookie, 'Content-Type': 'application/json', 'X-EduPath': 'web' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  assert.equal(res.status, status, method + ' ' + path + ' ' + (data.error?.message ?? ''))
  const header = res.headers.getSetCookie().at(-1)
  if (header) cookie = header.includes('Max-Age=0') ? '' : header.split(';')[0]
  return data.data
}

console.log('Akun uji', email)
const { paths, topics } = await request('catalog')
const path = paths.find((p) => p.slug === 'cybersecurity-analyst')
const skills = topics.filter((t) => t.pathway_id === path.id)
assert.ok(skills.length >= 2)
await request('progress', 'PUT', {}, 401)
const signup = await request('users', 'POST', { name: 'Uji EduPath', email, password })
assert.equal(signup.user.hasPathway, false)
await request('admin', 'GET', undefined, 403)
await request('admin/programs', 'POST', {}, 403)
await request('users', 'POST', { name: 'Duplikat', email, password }, 409)
const skill = skills[0].id
await request('progress', 'PUT', { skill })
await request('progress', 'PUT', { skill, done: true })
await request('session', 'DELETE')
assert.equal((await request('session')).user, null)
const { user } = await request('session', 'POST', { email, password })
assert.deepEqual(user.completed, [skill])
assert.equal(user.progress[0].skill_id, skills[1].id)
const undone = await request('progress', 'PUT', { skill, done: false })
assert.equal(undone.user.completed.length, 0)
console.log('OK akun, izin, progres dan login ulang')

const review = {
  path: path.id,
  method: 'groq',
  consent: true,
  text: 'Pendidikan universitas. Proyek Linux. Skills DNS. CV test@example.test github.com 25 pengguna',
}
await request('reviews', 'POST', { ...review, method: 'local' }, 422)
for (const method of ['groq', 'gemini']) {
  await request('reviews', 'POST', { ...review, method, consent: false }, 422)
  await request('reviews', 'POST', { ...review, method }, 503)
}
const scan = { path: path.id, method: 'groq', consent: true, images: ['invalid'] }
await request('reviews', 'POST', scan, 422)
await request('reviews', 'POST', { ...scan, pdfConsent: true }, 422)
await request('reviews', 'POST', { ...scan, pdfConsent: true, images: Array(4).fill('x') }, 422)
assert.deepEqual(await request('reviews'), [])

compose('exec', '-T', 'web', 'php', '-r', `
  require "/var/www/backend/bootstrap.php";
  require "/var/www/backend/modules/reviews.php";
  $id = query("SELECT id FROM users WHERE email=?", [$argv[1]])->fetchColumn();
  for ($i = 0; $i < 5; $i++) {
      saveReview($id, (int) $argv[2], ["method" => "groq", "total" => 100]);
  }
`, email, String(path.id))
await request('reviews', 'POST', review, 409)
const rows = await request('reviews')
assert.equal(rows.length, 5)
assert.equal(Number(rows[0].average_score), 100)
await request('session', 'DELETE')
const second = await request('users', 'POST', { name: 'Akun kedua', email: 'b-' + email, password })
assert.equal(second.user.hasPathway, false)
assert.deepEqual(await request('reviews'), [])
await request('reviews', 'DELETE', { id: rows[0].id }, 404)
await request('session', 'DELETE')
await request('session', 'POST', { email, password })
assert.equal((await request('reviews')).length, 5)
for (const row of rows) await request('reviews', 'DELETE', { id: row.id })
assert.equal((await request('reviews')).length, 0)
await request('session', 'DELETE')
console.log('OK review, batas lima hasil, hapus riwayat')

async function testAdmin() {
  const admin = 'admin-' + email
  const output = compose('exec', '-T', 'web', 'php', '/var/www/backend/cli/create-admin.php', admin)
  const secret = output.split('\n').at(-1)
  if (!/^[a-f0-9]{36}$/.test(secret)) throw new Error('Gagal membuat akun admin uji')
  await request('session', 'POST', {
    email: admin,
    password: secret,
  })
  const stats = await request('admin')
  const item = {
    title: email,
    category: 'Uji',
    provider_name: 'EduPath Test',
    mode: 'online',
    paths: [path.id],
    description: 'Data pengujian otomatis',
    registration_status: 'open',
    source_url: 'https://example.org/',
    location: 'Yogyakarta',
    duration_label: '8 minggu',
    requirements: 'Laptop',
    fee_type: 'paid',
    fee_amount: 150000,
    fee_currency: 'IDR',
  }
  const { id } = await request('admin/programs', 'POST', item)
  await request('admin/programs', 'PUT', { ...item, id, mode: 'hybrid' })
  const updated = (await request('catalog')).programs.find((p) => p.id === id)
  assert.equal(updated.mode, 'hybrid')
  assert.equal(Number(updated.fee_amount), item.fee_amount)
  for (const key of ['location', 'duration_label', 'requirements', 'registration_status', 'source_url', 'fee_currency']) {
    assert.equal(updated[key], item[key])
  }
  await request('admin/programs', 'PUT', { ...item, id, fee_amount: -1 }, 422)
  await request('admin/programs', 'DELETE', { id })
  assert.equal((await request('admin')).programs, stats.programs)
  await request('session', 'DELETE')
  console.log('OK admin dan katalog')
}

await testAdmin()
