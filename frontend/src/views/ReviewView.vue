<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Upload } from '@lucide/vue'
import { api } from '../services/api'
import { pathways } from '../services/catalog'
import { progress } from '../services/session'

const router = useRouter()
const path = ref(progress.value[0]?.path.id ?? '')
const count = ref(2)
const method = ref('local')
const consent = ref(false)
const file = ref(null)
const busy = ref(false)
const error = ref('')

async function readPdf(pdf) {
  if (!pdf || pdf.size > 4 * 1024 ** 2 || pdf.type !== 'application/pdf') {
    throw new Error('Pilih satu PDF maksimal 4 MB.')
  }
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist')
  GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  const task = getDocument({ data: await pdf.arrayBuffer() })
  try {
    const doc = await task.promise
    let text = ''
    for (let i = 1; i <= doc.numPages && text.length < 100000; i++) {
      const page = await doc.getPage(i)
      const content = await page.getTextContent()
      text += content.items.map((item) => item.str).join(' ') + '\n'
    }
    return text.trim().length >= 40 ? text : ''
  } catch (e) {
    throw new Error(e.name === 'PasswordException'
      ? 'Gunakan PDF tanpa kata sandi.'
      : 'PDF gagal dibuka. Periksa file atau ekspor ulang ke PDF.')
  } finally {
    await task.destroy()
  }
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
  busy.value = true
  error.value = ''
  try {
    const pdf = file.value.files[0]
    const text = await readPdf(pdf)
    const document = { text }
    if (!text) {
      if (method.value !== 'gemini') {
        throw new Error('Teks terlalu sedikit untuk review lokal. Pilih Google Gemini untuk PDF gambar atau gunakan PDF dengan teks yang bisa disalin.')
      }
      if (!confirm('Teks tidak cukup terbaca. Kirim seluruh file PDF, termasuk gambar dan data pribadi di dalamnya, ke Google Gemini melalui server EduPath untuk review ini?')) return
      document.pdf = await encodePdf(pdf)
      document.pdfConsent = true
    }
    const result = await api('reviews', 'POST', {
      path: path.value, count: count.value, ...document, method: method.value, consent: consent.value,
    })
    await router.push('/review-cv/' + result.id)
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page narrow">
    <h1>Review CV</h1>
    <form class="stack" @submit.prevent="submit">
      <label class="panel">
        <strong class="actions"><Upload :size="18" /> Unggah CV dalam PDF</strong>
        <span class="muted">Satu dokumen, maksimal 4 MB</span>
        <input ref="file" required type="file" accept=".pdf,application/pdf" :disabled="busy" @change="consent = false" />
      </label>
      <label
        >Jalur tujuan
        <select v-model="path" required :disabled="busy" @change="consent = false">
          <option disabled value="">Pilih jalur</option>
          <option v-for="item in pathways" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <label v-if="method === 'local'"
        >Jumlah pengecekan
        <select v-model="count" :disabled="busy">
          <option :value="1">1 · Kelengkapan</option>
          <option :value="2">2 · Tambah kesesuaian jalur</option>
          <option :value="3">3 · Tambah bukti pekerjaan</option>
        </select>
      </label>
      <label>Metode review
        <select v-model="method" :disabled="busy" @change="consent = false">
          <option value="local">Lokal · Aturan dan kata kunci</option>
          <option value="gemini">Google Gemini · Analisis AI</option>
        </select>
      </label>
      <p v-if="method === 'gemini'" class="muted">
        Gemini memeriksa apakah dokumen ini CV, lalu menilai struktur (25%), kesesuaian jalur (25%),
        keterampilan dan proyek (30%), serta bahasa (20%).
      </p>
      <label v-if="method === 'gemini'" class="consent">
        <input v-model="consent" type="checkbox" required :disabled="busy" />
        Saya setuju seluruh teks CV dan jalur tujuan dikirim ke Google Gemini.
        Hapus informasi sensitif dari PDF sebelum mengunggah.
      </label>
      <small class="muted">EduPath menyimpan maksimal lima hasil review. File PDF tidak disimpan.</small>
      <p role="alert" v-if="error">{{ error }}</p>
      <button class="btn" :disabled="busy">{{ busy ? 'Memeriksa…' : 'Mulai review' }}</button>
      <RouterLink class="link" to="/riwayat">Riwayat review</RouterLink>
    </form>
  </div>
</template>

<style scoped>
.stack .consent {
  display: flex;
  align-items: baseline;
  font-size: 0.875rem;
}
</style>
