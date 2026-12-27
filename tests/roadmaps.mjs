import assert from 'node:assert/strict'

const base = process.argv[2] ?? 'http://127.0.0.1:8080'
const response = await fetch(new URL('/api/catalog', base))
assert.equal(response.status, 200)
const { data } = await response.json()

for (const [slug, reference, minimum] of [
  ['frontend-developer', 'frontend', 25],
  ['backend-developer', 'backend', 25],
  ['cybersecurity-analyst', 'cyber-security', 24],
]) {
  const path = data.paths.find((item) => item.slug === slug)
  assert.equal(path?.source_url, 'https://roadmap.sh/' + reference)
  const topics = data.topics.filter((item) => item.pathway_id === path.id)
  assert.ok(topics.length >= minimum, slug)
  const links = new Set()
  for (const topic of topics) {
    const url = new URL(topic.resource_url)
    assert.equal(url.protocol, 'https:', topic.name)
    assert.ok(!['example.com', 'roadmap.sh'].includes(url.hostname), topic.name)
    assert.ok(topic.description?.trim(), topic.name)
    links.add(url.href)
  }
  assert.equal(links.size, topics.length, slug)
  console.log(slug, topics.length, 'topik dengan sumber berbeda')
}
