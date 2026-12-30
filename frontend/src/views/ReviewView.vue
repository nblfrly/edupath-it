<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import { api } from '../services/api'
import { pathways } from '../services/catalog'
import { progress } from '../services/session'

const router = useRouter()
const path = ref(progress.value[0]?.path.id ?? '')
const method = ref('groq')
const consent = ref(false)
const file = ref(null)
const busy = ref(false)
const error = ref('')
const quota = ref(null)
const now = ref(Date.now())
let timer
let refreshing = false

const blocked = computed(() => quota.value && (
  !quota.value.remaining || !quota.value.dailyRemaining || quota.value.history >= 5
))
const countdown = computed(() => {
  const seconds = Math.max(0, Math.ceil((quota.value.resetAt - now.value) / 1000))
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
})

async function loadQuota() {
  if (refreshing) return
  refreshing = true
  try {
    const data = await api('reviews/quota')
    now.value = Date.now()
    const seconds = data.dailyRemaining ? data.resetIn : data.dailyResetIn
    quota.value = { ...data, resetAt: now.value + seconds * 1000 }
  } catch {
    quota.value = null
  } finally {
    refreshing = false
  }
}

onMounted(() => {
  loadQuota()
  window.addEventListener('focus', loadQuota)
  timer = setInterval(() => {
    now.value = Date.now()
    if (quota.value && now.value >= quota.value.resetAt) {
      loadQuota()
    }
  }, 1000)
})
onUnmounted(() => {
  window.removeEventListener('focus', loadQuota)
  clearInterval(timer)
})

async function readPdf(pdf) {
  if (!pdf || pdf.size > 4 * 1024 ** 2 || pdf.type !== 'application/pdf') {
    throw new Error('Pilih satu PDF maksimal 4 MB.')
  }
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist')
  GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  const task = getDocument({ data: await pdf.arrayBuffer(), isEvalSupported: false, useWasm: false })
  try {
    const doc = await task.promise
    let text = ''
    let scanned = false
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const content = await page.getTextContent()
      const line = content.items.map(item => item.str).join(' ').trim()
      if (!line) scanned = true
      text += line + '\n'
      if (text.length > 100000) throw new RangeError('Teks CV terlalu panjang. Ringkas dokumen lalu coba lagi.')
    }
    if (!scanned && text.trim().length >= 40) return { text }
    if (method.value === 'gemini') {
      if (!confirm('Sebagian teks tidak terbaca. Kirim seluruh PDF beserta data pribadi di dalamnya ke Google Gemini?')) return
      return { pdf: await encodePdf(pdf), pdfConsent: true }
    }
    if (doc.numPages > 3) {
      throw new RangeError('Groq menerima maksimal 3 halaman pindai. Pilih Gemini untuk PDF ini.')
    }
    if (!confirm('Sebagian teks tidak terbaca. Kirim gambar semua halaman beserta data pribadi di dalamnya ke Groq?')) return
    return { images: await renderPages(doc), pdfConsent: true }
  } catch (e) {
    if (e instanceof RangeError) throw e
    throw new Error(e.name === 'PasswordException'
      ? 'Gunakan PDF tanpa kata sandi.'
      : 'PDF gagal dibuka. Periksa file atau ekspor ulang ke PDF.')
  } finally {
    await task.destroy()
  }
}

async function renderPages(doc) {
  const canvas = document.createElement('canvas')
  const images = []
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i)
    const { width, height } = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: 1600 / Math.max(width, height) })
    canvas.width = Math.round(viewport.width)
    canvas.height = Math.round(viewport.height)
    await page.render({ canvas, viewport }).promise
    images.push(canvas.toDataURL('image/jpeg', 0.85).split(',')[1])
  }
  return images
}

function encodePdf(pdf) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(new Error('File gagal dibaca.'))
    reader.readAsDataURL(pdf)
  })
}

async function submit() {
  if (busy.value || blocked.value) return
  busy.value = true
  error.value = ''
  try {
    const document = await readPdf(file.value.files[0])
    if (!document) return
    const result = await api('reviews', 'POST', {
      path: path.value, ...document, method: method.value, consent: consent.value,
    })
    await router.push('/review-cv/' + result.id)
  } catch (e) {
    await loadQuota()
    error.value = blocked.value ? '' : e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page narrow">
    <h1>Review CV</h1>
    <div v-if="quota" class="quota">
      <span v-if="quota.remaining">Sisa kuota akun <strong>{{ quota.remaining }} dari {{ quota.limit }}</strong></span>
      <strong v-else>Kuota akun habis</strong>
      <span v-if="quota.dailyRemaining">Diperbarui dalam {{ countdown }}</span>
      <span v-else>Kuota harian EduPath habis hingga pukul 07.00 WIB.</span>
    </div>
    <p v-else class="muted">Kuota diperiksa saat kamu mulai review.</p>
    <p v-if="quota?.history >= 5" role="status">
      Riwayat penuh. <RouterLink class="link" to="/riwayat">Hapus satu hasil</RouterLink> untuk melanjutkan.
    </p>
    <form class="stack" @submit.prevent="submit">
      <label class="panel">
        <strong class="actions"><AppIcon name="upload" :size="18" /> Unggah CV dalam PDF</strong>
        <span class="muted">PDF teks atau hasil pindai, maksimal 4 MB. Groq menerima hingga 3 halaman pindai.</span>
        <input ref="file" required type="file" accept=".pdf,application/pdf" :disabled="busy" @change="consent = false" />
      </label>
      <label>Jalur tujuan
        <select v-model="path" required :disabled="busy" @change="consent = false">
          <option disabled value="">Pilih jalur</option>
          <option v-for="item in pathways" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <label>Metode review
        <select v-model="method" :disabled="busy" @change="consent = false">
          <option value="groq">Groq</option>
          <option value="gemini">Google Gemini</option>
        </select>
      </label>
      <p class="muted">
        AI memeriksa apakah dokumen ini CV, lalu menilai struktur (25%), kesesuaian jalur (25%),
        keterampilan dan proyek (30%), serta bahasa (20%).
      </p>
      <label class="consent">
        <input v-model="consent" type="checkbox" required :disabled="busy" />
        Saya setuju seluruh teks CV dan jalur tujuan dikirim ke {{ method === 'groq' ? 'Groq' : 'Google Gemini' }}.
        Hapus informasi sensitif dari PDF sebelum mengunggah.
      </label>
      <small class="muted">Hanya hasil yang tersimpan mengurangi kuota akun. EduPath menyimpan maksimal lima hasil dan tidak menyimpan PDF.</small>
      <p role="alert" v-if="error">{{ error }}</p>
      <button class="btn" :disabled="busy || blocked">{{ busy ? 'Memeriksa…' : 'Mulai review' }}</button>
      <RouterLink class="link" to="/riwayat">Riwayat review</RouterLink>
    </form>
  </div>
</template>

<style scoped>
.quota {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  color: var(--muted);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  margin-bottom: 1rem;
}
.quota strong { color: var(--primary); }
.stack .consent {
  display: flex;
  align-items: baseline;
  font-size: 0.875rem;
}
</style>
