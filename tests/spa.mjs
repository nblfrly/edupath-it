import assert from 'node:assert/strict'

const base = process.argv[2] ?? 'http://127.0.0.1:8080'

async function check(path, status, type) {
  const response = await fetch(new URL(path, base), {
    redirect: 'manual',
    signal: AbortSignal.timeout(8000),
  })
  assert.equal(response.status, status, path)
  if (path === '/') {
    const policy = response.headers.get('content-security-policy')
    assert.match(policy, /script-src 'self';/)
    assert.match(policy, /frame-ancestors 'none'/)
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
  }
  if (type) assert.match(response.headers.get('content-type'), type, path)
  console.log(status, path)
  return response.text()
}

const html = await check('/', 200, /^text\/html/)
assert.match(html, /id="app"/)
await check('/css/theme.css', 200, /^text\/css/)
await check('/images/logo.svg', 200, /^image\/svg\+xml/)
await check('/images/icons/search.svg', 200, /^image\/svg\+xml/)
await check('/images/trail.svg', 200, /^image\/svg\+xml/)
await check('/images/favicon.svg', 200, /^image\/svg\+xml/)
for (const ext of ['js', 'css']) {
  const asset = html.match(new RegExp('"(\/assets\/[^"]+\\.' + ext + ')"'))
  assert.ok(asset, 'Missing Vite asset: ' + ext)
  await check(asset[1], 200, ext === 'js' ? /javascript/ : /^text\/css/)
}

for (const path of [
  '/program?q=web',
  '/program/4',
  '/jalur/cybersecurity-analyst',
  '/admin/program',
]) {
  assert.equal(await check(path, 200, /^text\/html/), html)
}
for (const path of ['/assets/missing.js', '/assets/missing', '/.env', '/config/database.php']) {
  await check(path, 404)
}
await check('/api/unknown', 404, /^application\/json/)
