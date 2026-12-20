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
    if (text.trim().length < 40) throw new Error()
    return text
  } catch {
    throw new Error('Teks CV tidak terbaca. Gunakan PDF berisi teks tanpa kata sandi.')
  } finally {
    await task.destroy()
  }
}

async function submit() {
  busy.value = true
  error.value = ''
  try {
    const text = await readPdf(file.value.files[0])
    const result = await api('reviews', 'POST', { path: path.value, count: count.value, text })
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
        <input ref="file" required type="file" accept=".pdf,application/pdf" />
      </label>
      <label
        >Jalur tujuan
        <select v-model="path" required>
          <option disabled value="">Pilih jalur</option>
          <option v-for="item in pathways" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <label
        >Jumlah pengecekan
        <select v-model="count">
          <option :value="1">1 · Kelengkapan</option>
          <option :value="2">2 · Tambah kesesuaian jalur</option>
          <option :value="3">3 · Tambah bukti pekerjaan</option>
        </select>
      </label>
      <small class="muted"
        >Pemeriksaan memakai aturan dan kata kunci. Browser mengirim teks CV ke server EduPath.
        Hanya skor dan saran yang disimpan, maksimal lima hasil.</small
      >
      <p role="alert" v-if="error">{{ error }}</p>
      <button class="btn" :disabled="busy">{{ busy ? 'Memeriksa…' : 'Mulai review' }}</button>
      <RouterLink class="link" to="/riwayat">Riwayat review</RouterLink>
    </form>
  </div>
</template>
