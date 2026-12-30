<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import { api } from '../services/api'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const providers = { gemini: 'Google Gemini', groq: 'Groq' }
const priorities = { high: 'Tinggi', medium: 'Sedang', low: 'Rendah' }
const rows = ref([])
const loading = ref(true)
const error = ref('')
const result = computed(() => rows.value.find((row) => row.id === Number(route.params.id)))

onMounted(async () => {
  try {
    rows.value = await api('reviews')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})

async function remove(row) {
  if (!confirm('Hapus hasil review ' + row.name + ' dari riwayat?')) return
  try {
    await api('reviews', 'DELETE', { id: row.id })
    rows.value = rows.value.filter((item) => item.id !== row.id)
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <div class="page narrow">
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="loading">Memuat hasil…</p>
    <template v-else-if="result">
      <h1>Hasil review CV</h1>
      <p>{{ result.name }} / {{ result.created_at }}</p>
      <section class="panel">
        <h2>{{ Number(result.average_score) }} / 100</h2>
        <p>{{ providers[result.feedback.method] ?? 'Review lokal (lama)' }} ·
          {{ result.feedback.total != null ? 'Skor berbobot' : 'Rata-rata skor kriteria' }}
        </p>
        <progress :value="result.average_score" max="100" aria-label="Skor CV" />
        <p v-if="result.feedback.summary">{{ result.feedback.summary }}</p>
        <p v-if="result.feedback.fitAnalysis">{{ result.feedback.fitAnalysis }}</p>
        <h3 v-if="result.feedback.strengths?.length">Kekuatan</h3>
        <ul v-if="result.feedback.strengths?.length">
          <li v-for="point in result.feedback.strengths" :key="point">{{ point }}</li>
        </ul>
        <h3 v-if="result.feedback.improvements?.length">Yang perlu diperbaiki</h3>
        <ul v-if="result.feedback.improvements?.length">
          <li v-for="tip in result.feedback.improvements" :key="tip">{{ tip }}</li>
        </ul>
        <span v-if="result.feedback.skills?.length"
          >Topik terdeteksi · {{ result.feedback.skills.join(', ') }}</span
        >
      </section>
      <section v-for="check in result.feedback.checks" :key="check.name">
        <h2>{{ check.name }} · {{ check.score }}/100</h2>
        <p v-if="check.reason"><strong>Bobot {{ check.weight }}%</strong> · {{ check.reason }}</p>
        <p v-for="tip in check.tips" :key="tip">{{ tip }}</p>
        <p v-if="check.tips?.length === 0">Semua indikator bagian ini terdeteksi.</p>
      </section>
      <section v-if="result.feedback.suggestions?.length">
        <h2>Prioritas perbaikan</h2>
        <div v-for="item in result.feedback.suggestions" :key="item.text" class="panel">
          <strong>{{ item.section }} · {{ priorities[item.priority] }}</strong>
          <p>{{ item.text }}</p>
        </div>
      </section>
      <section><RouterLink class="link" to="/riwayat">Lihat riwayat</RouterLink></section>
    </template>
    <NotFoundView v-else-if="route.params.id && !error" />
    <template v-else>
      <h1>Riwayat review</h1>
      <p>{{ rows.length }} dari 5 hasil tersimpan di akunmu.</p>
      <div v-for="row in rows" :key="row.id" class="row">
        <RouterLink class="actions link" :to="'/review-cv/' + row.id">
          <AppIcon name="file-text" :size="18" /> {{ row.name }} · {{ Number(row.average_score) }}/100 ·
          {{ row.created_at.slice(0, 10) }}
        </RouterLink>
        <button class="bare danger" @click="remove(row)">Hapus</button>
      </div>
    </template>
    <section><RouterLink class="btn" to="/review-cv">Review CV baru</RouterLink></section>
  </div>
</template>
