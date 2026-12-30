<script setup>
import { computed, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { useRoute } from 'vue-router'
import { pathways, programs, registrationClosed, external } from '../services/catalog'
import { user, progress, track } from '../services/session'
import ProgramList from '../components/ProgramList.vue'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const path = pathways.find((p) => p.slug === route.params.slug)
const reference = external(path?.source_url)
const related = programs.filter((p) => !registrationClosed(p) && p.pathways.includes(path))
const entry = computed(() => progress.value.find((item) => item.path === path))
const selected = ref(
  path?.topics.find((t) => t.id === Number(route.query.topik)) ??
    entry.value?.next ??
    path?.topics[0],
)
const list = ref(false)
const resource = computed(() => external(selected.value?.resource_url))
const provider = computed(() => resource.value && new URL(resource.value).hostname.replace(/^www\./, ''))
const panel = ref(null)
const busy = ref(false)
const error = ref('')
const notice = ref('')
const stages = {
  'full-stack-developer': ['Antarmuka', 'Server dan data', 'Pengujian dan rilis'],
  'data-analyst': ['Persiapan data', 'Analisis SQL', 'Pelaporan'],
  'data-scientist': ['Persiapan data', 'Eksplorasi dan hipotesis', 'Pemodelan'],
  'machine-learning-engineer': ['Fondasi model', 'Validasi dan optimasi', 'Operasi model'],
  'ui-ux-designer': ['Riset', 'Desain antarmuka', 'Validasi dan serah terima'],
  'cloud-engineer': ['Komputasi', 'Jaringan dan penyimpanan', 'Operasi layanan'],
  'network-engineer': ['Protokol dan alamat', 'Layanan jaringan', 'Operasi jaringan'],
  'frontend-developer': ['Fondasi web', 'Layout dan interaksi', 'JavaScript dan alat kerja', 'Vue dan TypeScript', 'Kualitas dan rilis'],
  'backend-developer': ['Fondasi server', 'Pemrograman dan data', 'Transaksi dan autentikasi', 'Akses dan desain API', 'Operasional layanan'],
  'cybersecurity-analyst': ['Dasar komputer', 'Jaringan komputer', 'Keamanan sistem', 'Analisis ancaman'],
}
const projects = {
  'full-stack-developer': 'Bangun katalog dengan Vue, PHP dan MySQL. Uji pencarian, login dan hak edit, lalu jalankan aplikasinya lewat Docker Compose.',
  'data-analyst': 'Olah transaksi contoh menjadi dashboard bulanan. Cocokkan total dengan SQL, jelaskan dua tren dan usulkan satu tindakan.',
  'data-scientist': 'Prediksi waktu pengiriman. Bandingkan model dengan median data latih dan jelaskan tiga prediksi yang paling meleset.',
  'machine-learning-engineer': 'Sajikan model klasifikasi melalui API lokal. Sertakan validasi input, metrik uji dan panduan reproduksi hasil.',
  'ui-ux-designer': 'Buat prototipe pencarian kelas di Figma. Dokumentasikan hasil uji pengguna dan perubahan desain yang kamu buat.',
  'cloud-engineer': 'Rancang layanan katalog dengan dua zona. Sertakan diagram jaringan, rencana pemulihan dan perkiraan biaya bulanan.',
  'network-engineer': 'Rancang jaringan dua ruang kelas. Buat tabel alamat, diagram dan prosedur diagnosis saat satu perangkat kehilangan koneksi.',
  'frontend-developer': 'Buat katalog Vue dengan pencarian, filter, dan halaman detail. Uji pada lebar 360 piksel dan desktop. Pastikan semua kontrol dapat dijangkau dengan keyboard dan tautan detail tetap berfungsi setelah halaman dimuat ulang.',
  'backend-developer': 'Bangun API katalog dengan PHP dan MySQL di Docker. Buktikan bahwa pengunjung bisa membaca katalog, hanya admin bisa mengubahnya, dan data bisa dipulihkan dari backup. Sertakan spesifikasi OpenAPI dan hasil tes.',
  'cybersecurity-analyst': 'Susun laporan dari log latihan tanpa data pribadi. Sertakan kronologi, bukti, tingkat risiko, dan alasan penentuan prioritas. Jelaskan cara memulihkan layanan dan memeriksa keberhasilan pemulihan.',
}
const groups = []
const groupSize = Math.ceil((path?.topics.length || 1) / (stages[path?.slug]?.length || 1))
for (let i = 0; i < (path?.topics.length ?? 0); i += groupSize) {
  groups.push({
    name: stages[path.slug]?.[i / groupSize] ?? path.name,
    topics: path.topics.slice(i, i + groupSize),
  })
}

function completed(topic) {
  return entry.value?.done.includes(topic)
}

async function save(topic, done) {
  busy.value = true
  error.value = ''
  try {
    await track(topic.id, done)
    notice.value = done === undefined ? 'Topik tersimpan.' : 'Progres diperbarui.'
    if (done && entry.value.next) selected.value = entry.value.next
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

function select(topic) {
  selected.value = topic
  notice.value = ''
  if (entry.value && !completed(topic)) save(topic)
  if (window.innerWidth <= 800) panel.value.scrollIntoView({ block: 'start' })
}

function skip() {
  const index = path.topics.indexOf(selected.value)
  const order = [...path.topics.slice(index + 1), ...path.topics.slice(0, index)]
  const next = order.find((t) => !completed(t))
  if (next) select(next)
  else notice.value = 'Tidak ada topik lain yang tersisa.'
}
</script>

<template>
  <div v-if="path" class="page">
    <RouterLink class="crumb" to="/jalur">Roadmap</RouterLink> / {{ path.name }}
    <h1>{{ path.name }}</h1>
    <p>
      {{ entry?.done.length ?? 0 }} dari {{ path.topics.length }} topik selesai ·
      {{ entry?.percent ?? 0 }}%
    </p>
    <progress :value="entry?.percent ?? 0" max="100" aria-label="Progres jalur" />
    <div class="actions">
      <button class="outline actions" :aria-pressed="!list" @click="list = false">
        <AppIcon name="network" :size="16" /> Peta
      </button>
      <button class="outline actions" :aria-pressed="list" @click="list = true">
        <AppIcon name="list" :size="16" /> Daftar
      </button>
      <a v-if="reference" class="link actions" :href="reference" target="_blank" rel="noopener noreferrer">
        Referensi roadmap.sh <AppIcon name="arrow-up-right" :size="16" />
      </a>
      <small v-else class="muted">Selesai / Dipelajari / Belum dimulai</small>
    </div>
    <section v-if="selected" class="roadmap">
      <div :class="{ map: !list }">
        <div v-for="(group, i) in groups" :key="i" class="stage">
          <h2>0{{ i + 1 }} · {{ group.name }}</h2>
          <div class="topics">
            <button
              v-for="topic in group.topics"
              :key="topic.id"
              :disabled="busy"
              :class="{ done: completed(topic) }"
              :aria-pressed="selected === topic"
              @click="select(topic)"
            >
              <AppIcon name="check" v-if="completed(topic)" :size="16" aria-label="Selesai" />
              {{ topic.name }}
            </button>
          </div>
        </div>
        <details v-if="projects[path.slug]" class="finish">
          <summary>Proyek akhir</summary>
          <p>{{ projects[path.slug] }}</p>
        </details>
        <div v-else-if="entry?.percent === 100" class="finish">Jalur selesai</div>
      </div>
      <aside ref="panel" class="panel">
        <p class="eyebrow">
          {{ completed(selected) ? 'Selesai' : entry ? 'Sedang dipelajari' : 'Detail topik' }}
        </p>
        <h2 :key="selected.id" aria-live="polite">{{ selected.name }}</h2>
        <h3 v-if="reference">Latihan</h3>
        <p>{{ selected.description }}</p>
        <h3>Sumber belajar</h3>
        <a
          class="link actions"
          target="_blank"
          rel="noopener noreferrer"
          :href="
            resource ||
            'https://www.coursera.org/search?query=' + encodeURIComponent(selected.name)
          "
        >
          {{ provider ? 'Buka materi di ' + provider : 'Cari materi di Coursera' }}
          <AppIcon name="arrow-up-right" :size="16" />
        </a>
        <template v-if="related.length">
          <h3>Program terkait</h3>
          <RouterLink class="link" :to="'/program/' + related[0].id"
            >{{ related[0].title }} <AppIcon name="arrow-right" :size="16" /></RouterLink
          >
        </template>
        <div class="stack">
          <RouterLink
            v-if="!user"
            class="btn"
            :to="{ path: '/masuk', query: { next: route.path + '?topik=' + selected.id } }"
          >
            Masuk untuk mulai
          </RouterLink>
          <button v-else-if="!entry" class="btn" :disabled="busy" @click="save(selected)">
            Mulai roadmap
          </button>
          <template v-else>
            <button class="btn" :disabled="busy" @click="save(selected, !completed(selected))">
              {{ completed(selected) ? 'Batalkan selesai' : 'Tandai selesai' }}
            </button>
            <button v-if="entry.next" class="bare" :disabled="busy" @click="skip">
              Lewati topik
            </button>
          </template>
        </div>
        <p v-if="error" role="alert">{{ error }}</p>
        <small role="status">{{ notice }}</small>
      </aside>
    </section>
    <p v-else>Materi jalur ini belum tersedia.</p>
    <section>
      <h2>Program belajar</h2>
      <ProgramList :programs="related" />
    </section>
  </div>
  <NotFoundView v-else />
</template>

<style scoped>
h1 {
  margin-top: 1rem;
}
h3 {
  margin: 1.5rem 0 0.5rem;
}
.roadmap {
  display: grid;
  grid-template-columns: 2fr minmax(300px, 1fr);
  gap: 4vw;
  align-items: start;
}
aside {
  position: sticky;
  top: 6rem;
  scroll-margin-top: 6rem;
  overflow-wrap: anywhere;
}
.stage {
  padding: 1.25rem 0;
}
.stage h2,
.finish {
  font-size: 1rem;
  margin-bottom: 1.25rem;
}
.topics {
  display: grid;
  gap: 0.75rem;
}
.topics button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--control-radius);
  text-align: left;
}
.map .stage,
.map .topics {
  background: linear-gradient(var(--field-border), var(--field-border)) center / 1px 100% no-repeat;
}
.map h2,
.finish {
  background: var(--button);
  color: white;
  padding: 0.8rem;
  width: fit-content;
  margin-inline: auto;
  border-radius: var(--control-radius);
  text-align: center;
}
.map .topics {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 18%;
  grid-auto-rows: 1fr;
}
.map button {
  position: relative;
  justify-content: center;
  text-align: center;
}
.map button::before {
  content: '';
  position: absolute;
  width: 23%;
  left: 100%;
  border-top: 1px solid var(--field-border);
}
.map button:nth-child(even)::before {
  left: auto;
  right: 100%;
}
.topics .done {
  background: color-mix(in srgb, #27ba83 14%, var(--surface));
  border-color: #45997a;
}
@media (prefers-reduced-motion: no-preference) {
  aside h2 {
    animation: rise 200ms ease-out;
  }
  .topics button {
    transition: background-color 180ms, color 180ms, border-color 180ms;
  }
  .topics .done .icon {
    animation: confirm 260ms ease-out;
  }
}
@keyframes confirm {
  from { scale: 0.5; }
  65% { scale: 1.15; }
}
.topics button:hover,
.topics button[aria-pressed='true'] {
  outline: 2px solid var(--primary);
  background: var(--avatar);
  color: var(--primary);
}
.finish {
  color: var(--primary);
  background: var(--avatar);
}
summary {
  cursor: pointer;
  font-weight: 600;
}
.finish p {
  max-width: 48ch;
  margin: 1rem auto 0;
}
@media (max-width: 800px) {
  .roadmap {
    grid-template-columns: minmax(0, 1fr);
  }
  aside {
    position: static;
  }
  .map button {
    padding: 0.625rem 0.25rem;
    font-size: 0.8125rem;
  }
}
</style>
