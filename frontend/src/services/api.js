export async function api(path, method = 'GET', data) {
  const provider = path === 'reviews' && method === 'POST'
    ? { gemini: 'Gemini', groq: 'Groq' }[data?.method]
    : null
  let response
  try {
    response = await fetch('/api/' + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-EduPath': 'web' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(provider ? 95000 : 12000),
    })
  } catch (error) {
    if (provider && error.name === 'TimeoutError') {
      throw new Error('Waktu tunggu habis. Periksa riwayat sebelum mengirim ulang CV.')
    }
    throw new Error('Server tidak dapat dijangkau. Coba lagi.')
  }
  const result = await response.json().catch(() => null)
  if (response.status === 401 && path !== 'session') {
    location.replace('/masuk?next=' + encodeURIComponent(location.pathname + location.search))
  }
  if (!response.ok || !result) {
    if (provider && !result?.error?.message) {
      throw new Error(`Hasil review ${provider} tidak dapat dibaca (HTTP ${response.status}). Periksa riwayat atau pilih penyedia lain.`)
    }
    throw new Error(result?.error?.message || 'Data tidak tersedia. Coba lagi.')
  }
  return result.data
}
