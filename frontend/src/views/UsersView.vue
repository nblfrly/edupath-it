<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { api } from '../services/api'

const roles = { user: 'Pengguna', admin: 'Admin', super_admin: 'Super Admin' }
const users = ref([])
const term = ref('')
const filter = ref('')
const dialog = ref(null)
const target = ref(null)
const password = ref('')
const error = ref('')
const notice = ref('')
const loading = ref(true)
const saving = ref(false)
const promoting = computed(() => target.value?.role === 'user')
const filtered = computed(() => {
  const keyword = term.value.trim().toLowerCase()
  return users.value.filter(person =>
    (!filter.value || person.role === filter.value) &&
    (person.name + ' ' + person.email).toLowerCase().includes(keyword),
  )
})

onMounted(async () => {
  try {
    users.value = await api('admin/users')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})

async function confirmRole(person) {
  notice.value = ''
  error.value = ''
  target.value = person
  await nextTick()
  dialog.value.showModal()
}

function reset() {
  password.value = ''
  target.value = null
  error.value = ''
}

async function save() {
  if (saving.value) return
  saving.value = true
  error.value = ''
  const person = target.value
  try {
    const result = await api('admin/users', 'PUT', {
      id: person.id,
      role: promoting.value ? 'admin' : 'user',
      password: password.value,
    })
    person.role = result.role
    notice.value = person.email + ' sekarang berperan sebagai ' + roles[result.role] + '. Akun tersebut perlu masuk ulang.'
    dialog.value.close()
  } catch (e) {
    error.value = e.message
  } finally {
    password.value = ''
    saving.value = false
  }
}
</script>

<template>
  <div class="page users">
    <RouterLink class="crumb" to="/admin"><AppIcon name="arrow-left" :size="16" /> Dashboard admin</RouterLink>
    <h1>Kelola pengguna</h1>
    <p>Cari akun yang sudah terdaftar untuk memberikan atau mencabut akses admin.</p>
    <div class="filters">
      <label class="search">
        <AppIcon name="search" :size="19" />
        <input v-model="term" type="search" placeholder="Cari nama atau email" aria-label="Cari nama atau email" />
      </label>
      <select v-model="filter" aria-label="Filter peran">
        <option value="">Semua peran</option>
        <option v-for="(label, key) in roles" :key="key" :value="key">{{ label }}</option>
      </select>
    </div>
    <p v-if="loading" role="status">Memuat pengguna…</p>
    <p v-else-if="error && !target" role="alert">{{ error }}</p>
    <template v-else>
      <p v-if="notice" role="status">{{ notice }}</p>
      <div class="line labels"><span>Akun ({{ filtered.length }})</span><span>Peran</span><span>Akses</span></div>
      <p v-if="!filtered.length">Tidak ada akun yang cocok.</p>
      <div v-for="person in filtered" :key="person.id" class="line">
        <div><strong>{{ person.name }}</strong><p>{{ person.email }}</p></div>
        <span class="role">
          <AppIcon name="shield-check" v-if="person.role !== 'user'" :size="17" />
          {{ roles[person.role] }}
        </span>
        <button v-if="person.role !== 'super_admin'" class="outline"
          :class="{ danger: person.role === 'admin' }" @click="confirmRole(person)">
          {{ person.role === 'user' ? 'Jadikan Admin' : 'Cabut akses' }}
        </button>
        <span v-else class="muted">Dilindungi</span>
      </div>
    </template>

    <dialog ref="dialog" aria-labelledby="confirmation" @close="reset" @cancel="saving && $event.preventDefault()">
      <form v-if="target" @submit.prevent="save">
        <h2 id="confirmation">{{ promoting ? 'Jadikan Admin?' : 'Cabut akses admin?' }}</h2>
        <strong>{{ target.name }}</strong>
        <p>{{ target.email }}</p>
        <p>{{ promoting ? 'Akun ini dapat melihat dashboard dan mengelola program.' : 'Akun ini tetap bisa belajar dan mengakses progresnya.' }} Pengguna perlu masuk ulang.</p>
        <label class="field">Kata sandi Super Admin
          <input type="password" v-model="password" required autocomplete="current-password" autofocus />
        </label>
        <p v-if="error" role="alert">{{ error }}</p>
        <div class="actions">
          <button type="button" class="outline" :disabled="saving" @click="dialog.close()">Batal</button>
          <button class="btn" :disabled="saving">{{ saving ? 'Menyimpan…' : 'Konfirmasi' }}</button>
        </div>
      </form>
    </dialog>
  </div>
</template>

<style scoped>
.users { max-width: 960px; }
.crumb, .role {
  display: inline-flex;
  gap: 7px;
  align-items: center;
}
.role .icon { color: var(--primary); }
.filters, .line {
  display: grid;
  gap: 16px;
  align-items: center;
}
.filters {
  grid-template-columns: 1fr 210px;
  align-items: stretch;
  margin: 28px 0;
}
.filters .search { margin: 0; max-width: none; }
.line {
  grid-template-columns: minmax(0, 1fr) 22% 150px;
  padding: 16px;
  border-bottom: 1px solid var(--line);
}
.line > :last-child { justify-self: end; }
.line p, .role, .muted, .labels { font-size: 0.875rem; }
.labels {
  background: var(--panel);
  font-weight: 600;
  color: var(--muted);
}
[role="status"] { margin-bottom: 16px; color: var(--primary); }
dialog {
  width: min(92%, 440px);
  padding: 24px;
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}
dialog::backdrop { background: rgb(10 20 40 / 50%); }
dialog p { margin-bottom: 18px; }
.actions { justify-content: end; margin-top: 24px; }
@media (max-width: 640px) {
  .filters { grid-template-columns: 100%; }
  .filters .search { min-height: 48px; }
  .line { grid-template-columns: 1fr auto; padding: 16px 0; gap: 10px; }
  .line > :first-child { grid-column: 1 / -1; }
  .labels { padding: 12px; }
  .labels span:not(:first-child) { display: none; }
  .outline { font-size: 0.84rem; padding: 9px; }
}
</style>
