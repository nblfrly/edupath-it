<script setup>
import { computed, onMounted, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { user } from '../services/session'
import { api } from '../services/api'
import RegistrationChart from '../components/RegistrationChart.vue'

const stats = ref(null)
const busy = ref(false)
const error = ref('')
const expanded = ref(false)
const active = ref('overview')
const sections = [
  ['overview', 'Ringkasan', 'layout-dashboard'],
  ['roadmaps', 'Roadmap', 'route'],
  ['users', 'Pengguna', 'users'],
  ['programs', 'Program', 'book-open'],
  ['reviews', 'Review CV', 'file-text'],
]

const metrics = computed(() => [
  ['users', 'Pengguna', stats.value.users, 'users'],
  ['roadmaps', 'Roadmap aktif', stats.value.paths, 'route'],
  ['programs', 'Program aktif', stats.value.programs, 'book-open'],
  ['reviews', 'Review tersimpan', stats.value.reviews.total, 'file-text'],
])
const incomplete = computed(() => stats.value.roadmaps.filter(p => !p.topics || Number(p.missing)))
const ranking = computed(() => stats.value.roadmaps.slice(0, expanded.value ? undefined : 5))
const date = value => new Date(value + 'T00:00:00').toLocaleDateString('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric',
})

function jump(id) {
  active.value = id
  document.getElementById(id).focus()
  document.getElementById(id).scrollIntoView({ block: 'start' })
}

async function refresh() {
  busy.value = true
  error.value = ''
  try {
    stats.value = await api('admin')
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

onMounted(refresh)
</script>

<template>
  <div class="page dashboard">
    <nav aria-label="Bagian dashboard" v-if="stats">
      <button v-for="[id, label, icon] in sections" :key="id"
        :aria-current="active === id ? 'location' : undefined" @click="jump(id)">
        <AppIcon :name="icon" :size="18" /> {{ label }}
      </button>
    </nav>
    <div class="content">
      <div class="heading" id="overview" tabindex="-1">
        <h1>Dashboard admin</h1>
        <div class="actions">
          <RouterLink v-if="user.role === 'super_admin'" class="outline" to="/admin/pengguna">
            <AppIcon name="users" :size="17" /> Kelola pengguna
          </RouterLink>
          <button class="outline" aria-label="Muat ulang statistik" :disabled="busy" @click="refresh">
            <AppIcon name="refresh-cw" :size="17" />
          </button>
          <RouterLink class="btn" to="/admin/program/baru"><AppIcon name="plus" :size="18" /> Tambah program</RouterLink>
        </div>
      </div>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="busy" role="status">Memuat statistik…</p>
      <template v-if="stats">
        <div class="metrics">
          <button v-for="[id, label, total, icon] in metrics" :key="id" @click="jump(id)">
            <AppIcon :name="icon" :size="18" /> {{ label }}
            <strong>{{ total }}</strong>
          </button>
        </div>

        <div class="panels">
          <RegistrationChart :days="stats.registrations" />
          <section id="roadmaps" tabindex="-1">
            <div class="heading">
              <h2>Roadmap terpopuler</h2>
              <button v-if="stats.paths > 5" class="bare" :aria-expanded="expanded" @click="expanded = !expanded">
                {{ expanded ? 'Tutup' : 'Semua' }}
              </button>
            </div>
            <div class="rank caption"><span>Jalur</span><span>Peserta</span><span>Progres</span></div>
            <RouterLink v-for="path in ranking" :key="path.slug" class="rank" :to="'/jalur/' + path.slug">
              <span>{{ path.name }}
                <i :style="{ width: path.learners / (ranking[0].learners || 1) * 100 + '%' }"></i>
              </span>
              <b>{{ path.learners }}</b>
              <span>{{ path.progress == null ? '—' : path.progress + '%' }}</span>
            </RouterLink>
            <p>Progres rata-rata berdasarkan topik yang selesai.</p>
          </section>

          <section id="users" tabindex="-1">
            <div class="heading">
              <h2>Pengguna terbaru</h2>
              <RouterLink v-if="user.role === 'super_admin'" class="link" to="/admin/pengguna">Kelola pengguna</RouterLink>
            </div>
            <div class="item" v-for="person in stats.recent" :key="person.id">
              <span>{{ person.name }}</span><time>{{ date(person.joined) }}</time>
            </div>
            <p v-if="!stats.recent.length">Belum ada pengguna terdaftar.</p>
          </section>

          <section id="programs" tabindex="-1">
            <div class="heading">
              <h2>Batas pendaftaran</h2>
              <RouterLink class="link" to="/admin/program">Kelola program</RouterLink>
            </div>
            <p>14 hari ke depan · {{ stats.pending }} program menunggu kurasi</p>
            <RouterLink v-for="item in stats.deadlines" :key="item.id" class="item" :to="'/admin/program/' + item.id">
              <span>{{ item.title }}</span><time>{{ date(item.deadline) }}</time>
            </RouterLink>
            <p v-if="!stats.deadlines.length">Tidak ada pendaftaran yang segera ditutup.</p>
          </section>

          <section id="reviews" tabindex="-1">
            <h2>Review CV</h2>
            <div class="item">Sisa kuota hari ini <b>{{ stats.limit - stats.used }} / {{ stats.limit }}</b></div>
            <progress :value="stats.limit - stats.used" :max="stats.limit" aria-label="Sisa kuota review" />
            <p>Kuota kembali pukul 07.00 WIB. Percobaan gagal ikut dihitung.</p>
            <div class="item">Groq <b>{{ stats.reviews.groq }}</b></div>
            <div class="item">Gemini <b>{{ stats.reviews.gemini }}</b></div>
            <p>Hanya hasil AI yang masih tersimpan. Total review juga mencakup riwayat lokal lama.</p>
          </section>

          <section>
            <h2>Kelengkapan roadmap</h2>
            <p v-if="!incomplete.length">Semua topik sudah memiliki tautan belajar.</p>
            <RouterLink class="item" v-for="path in incomplete" :key="path.slug" :to="'/jalur/' + path.slug">
              <span>{{ path.name }}<small>{{ path.topics ? path.missing + ' topik tanpa sumber' : 'Belum ada topik' }}</small></span>
              <AppIcon name="arrow-up-right" :size="17" />
            </RouterLink>
          </section>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  display: grid;
  grid-template-columns: 170px minmax(0, 1fr);
  gap: 3vw;
  align-items: start;
  padding-top: 2.25rem;
}
.content { grid-column: -2; }
nav {
  position: sticky;
  top: 100px;
  display: grid;
  gap: 4px;
}
nav button, .btn, .outline, .metrics button {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 0.875rem;
}
nav button {
  border: none;
  border-radius: var(--control-radius);
  padding: 12px;
  background: transparent;
  color: var(--muted);
  font-weight: 600;
}
nav button:hover, nav [aria-current] {
  color: var(--primary);
  background: var(--avatar);
}
.heading, .item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.heading { flex-wrap: wrap; }
h1, .dashboard h2 { margin: 0; }
h1 { font-size: clamp(1.6rem, 3vw, 2rem); }
.dashboard h2 { font-size: 1.07rem; letter-spacing: -0.02em; }
.metrics, .panels {
  display: grid;
  gap: 18px;
  margin-top: 20px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.metrics button, .dashboard section {
  margin: 0;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  font-size: 0.875rem;
}
.metrics button {
  flex-wrap: wrap;
  color: var(--muted);
  text-align: left;
}
.metrics button:hover { border-color: var(--primary); }
.metrics .icon, .item .icon { color: var(--primary); }
.metrics strong {
  width: 100%;
  font-size: 2rem;
  line-height: 1.15;
  color: var(--ink);
}
[tabindex] { scroll-margin-top: 100px; outline: none; }
.item, .rank {
  padding: 11px 0;
  font-variant-numeric: tabular-nums;
}
.item { border-bottom: 1px solid var(--line); }
.item:last-child { border: 0; }
a:hover { color: var(--primary); }
time, small, .caption, section p {
  display: block;
  color: var(--muted);
  font-size: 0.8rem;
}
time { white-space: nowrap; }
section p { margin-top: 12px; }
.rank {
  display: grid;
  grid-template-columns: 1fr 52px 55px;
  gap: 6px;
  text-align: right;
  align-items: center;
  padding: 7px 0;
}
.rank span:first-child { text-align: left; }
.rank i {
  display: block;
  height: 4px;
  background: var(--primary);
  border-radius: 4px;
  margin-top: 4px;
}
.bare, .link { font-size: 0.83rem; }
@media (max-width: 1100px) {
  .dashboard { grid-template-columns: 100%; gap: 16px; }
  nav { position: static; display: flex; overflow-x: auto; }
  nav button { white-space: nowrap; }
}
@media (max-width: 850px) {
  .panels { grid-template-columns: 100%; }
  .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 520px) {
  .metrics, .panels { gap: 10px; }
  .metrics button, .dashboard section { padding: 14px; }
  .metrics button { font-size: 0.8rem; }
  .metrics .icon { display: none; }
}
</style>
