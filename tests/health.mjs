import assert from 'node:assert/strict'

const base = process.argv[2] ?? 'http://127.0.0.1:8080'
const dbOffline = process.argv.includes('--db-offline')

async function check(path, method, status) {
  const response = await fetch(new URL(path, base), {
    method,
    signal: AbortSignal.timeout(8000),
  })
  assert.equal(response.status, status, method + ' ' + path)
  assert.match(response.headers.get('content-type'), /^application\/json/)
  if (status === 405) assert.match(response.headers.get('allow'), /GET/)
  console.log(method, path, status)
  return response.json()
}

assert.equal((await check('/api/health', 'GET', 200)).data.status, 'ok')
const db = await check('/api/health/db', 'GET', dbOffline ? 503 : 200)
if (dbOffline) assert.equal(db.error.code, 'DATABASE_UNAVAILABLE')
else assert.equal(db.data.service, 'db')
assert.equal((await check('/api/unknown', 'GET', 404)).error.code, 'NOT_FOUND')
assert.equal((await check('/api/health', 'POST', 405)).error.code, 'METHOD_NOT_ALLOWED')
