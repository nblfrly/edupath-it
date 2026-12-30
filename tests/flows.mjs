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
const name = "D'Angelo <Tim A> & B"
const signup = await request('users', 'POST', { name, email, password })
assert.equal(signup.user.name, name)
assert.equal(signup.user.role, 'user')
assert.equal((await request('session')).user.name, name)
const missingHeader = await fetch(base + 'session', { method: 'DELETE', headers: { cookie } })
assert.equal(missingHeader.status, 403)
assert.equal((await request('session')).user.id, signup.user.id)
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
const initialQuota = await request('reviews/quota')
assert.equal(initialQuota.remaining, 3)
assert.ok(initialQuota.resetIn > 0 && initialQuota.resetIn <= 600)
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
assert.equal((await request('reviews/quota')).remaining, 3)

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
assert.equal((await request('reviews/quota')).history, 5)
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
const quota = await request('reviews/quota')
assert.equal(quota.history, 0)
assert.equal(quota.dailyRemaining, initialQuota.dailyRemaining)
compose('exec', '-T', 'web', 'php', '-r', `
  require "/var/www/backend/bootstrap.php";
  query("UPDATE gemini_usage SET window_start=window_start-600 WHERE bucket=?", ["user:" . $argv[1]]);
`, String(user.id))
assert.equal((await request('reviews/quota')).remaining, 3)
await request('session', 'DELETE')
await request('reviews/quota', 'GET', undefined, 401)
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
  await request('admin/users', 'GET', undefined, 403)
  await request('admin/users', 'PUT', {}, 403)
  assert.equal(stats.registrations.length, 30)
  assert.ok(stats.registrations.at(-1).count >= 2)
  assert.ok(stats.recent.length <= 5)
  assert.ok(stats.recent.every(person => !('email' in person) && !('password_hash' in person)))
  assert.equal(stats.roadmaps.length, stats.paths)
  assert.ok(stats.roadmaps.find(row => row.slug === path.slug).learners >= 1)
  assert.ok(stats.reviews.total >= stats.reviews.groq + stats.reviews.gemini)
  assert.ok(stats.used >= 0 && stats.used <= stats.limit)
  const item = {
    title: email,
    category: 'Uji',
    provider_name: 'EduPath Test',
    mode: 'online',
    paths: [path.id],
    description: name,
    registration_status: 'open',
    deadline: stats.registrations.at(-1).date,
    source_url: 'https://example.org/',
    location: 'Yogyakarta',
    duration_label: '8 minggu',
    requirements: 'Laptop',
    fee_type: 'paid',
    fee_amount: 150000,
    fee_currency: 'IDR',
  }
  await request('admin/programs', 'POST', { ...item, source_url: 'http://example.org/' }, 422)
  await request('admin/programs', 'POST', { ...item, registration_url: 'mailto:test@example.test' }, 422)
  const { id } = await request('admin/programs', 'POST', item)
  assert.ok((await request('admin')).deadlines.some(entry => entry.id == id))
  await request('admin/programs', 'PUT', { ...item, id, mode: 'hybrid' })
  const updated = (await request('catalog')).programs.find((p) => p.id === id)
  assert.equal(updated.description, name)
  assert.equal(updated.mode, 'hybrid')
  assert.equal(Number(updated.fee_amount), item.fee_amount)
  for (const key of ['location', 'duration_label', 'requirements', 'registration_status', 'source_url', 'fee_currency']) {
    assert.equal(updated[key], item[key])
  }
  await request('admin/programs', 'PUT', { ...item, id, fee_amount: -1 }, 422)
  await request('admin/programs', 'DELETE', { id })
  const after = await request('admin')
  assert.equal(after.programs, stats.programs)
  assert.ok(!after.deadlines.some(entry => entry.id == id))
  await request('session', 'DELETE')
  console.log('OK admin dan katalog')
}

await testAdmin()

const owner = 'super-' + email
const secret = compose('exec', '-T', 'web', 'php', '/var/www/backend/cli/create-admin.php', owner, '--super').split('\n').at(-1)
const { user: superAdmin } = await request('session', 'POST', { email: owner, password: secret })
const ownerCookie = cookie
const accounts = await request('admin/users')
assert.ok(accounts.every(person => !('password_hash' in person)))
const change = { id: user.id, role: 'admin', password: secret }
await request('admin/users', 'PUT', { ...change, password: 'wrong' }, 403)
await request('admin/users', 'PUT', { ...change, id: superAdmin.id }, 422)
await request('admin/users', 'PUT', { ...change, role: 'super_admin' }, 422)
await request('admin/users', 'PUT', change)
cookie = ''
await request('session', 'POST', { email, password })
await request('admin')
const promotedCookie = cookie
cookie = ownerCookie
await request('admin/users', 'PUT', { ...change, role: 'user' })
cookie = promotedCookie
await request('admin', 'GET', undefined, 401)
await request('session', 'POST', { email, password })
await request('admin', 'GET', undefined, 403)
console.log('OK konfirmasi, promosi, pencabutan dan pembatalan sesi')

const previousSession = cookie
cookie = ''
await request('session', 'POST', { email, password })
const newPassword = randomUUID()
await request('password', 'PUT', { password, newPassword: 'short' }, 422)
await request('password', 'PUT', { password, newPassword })
cookie = previousSession
await request('reviews', 'GET', undefined, 401)
await request('session', 'POST', { email, password: newPassword })
await request('session', 'DELETE')
compose('exec', '-T', 'web', 'php', '-r', `
  require "/var/www/backend/bootstrap.php";
  query("INSERT INTO auth_limits (user_id, started_at, attempts) VALUES (?, ?, 5)", [$argv[1], time()]);
`, String(user.id))
await request('session', 'POST', { email, password: newPassword }, 429)
console.log('OK data literal, sandi, sesi dan batas login')
