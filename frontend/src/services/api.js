export async function api(path, method = 'GET', data) {
  let response
  try {
    response = await fetch('/api/' + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-EduPath': 'web' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(data?.method === 'gemini' ? 95000 : 12000),
    })
  } catch {
    throw new Error('Server tidak dapat dijangkau. Coba lagi.')
  }
  const result = await response.json().catch(() => null)
  if (response.status === 401 && path !== 'session') {
    location.replace('/masuk?next=' + encodeURIComponent(location.pathname + location.search))
  }
  if (!response.ok || !result) {
    throw new Error(result?.error?.message || 'Data tidak tersedia. Coba lagi.')
  }
  return result.data
}
