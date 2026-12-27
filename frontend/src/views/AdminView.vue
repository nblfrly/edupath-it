<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { pathways, programs, loadCatalog } from '../services/catalog'
import { api } from '../services/api'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const router = useRouter()
const stats = ref(null)
const term = ref('')
const error = ref('')
const busy = ref(false)
const dialog = ref(null)
const target = ref(null)
const existing = programs.find((p) => p.id === Number(route.params.id))
const form = ref({
  id: existing?.id,
  title: existing?.title ?? '',
  provider_name: existing?.provider_name ?? '',
  category: existing?.category ?? '',
  description: existing?.description ?? '',
  mode: existing?.mode ?? 'online',
  paths: existing?.pathways.map((p) => p.id) ?? [],
  registration_url: existing?.registration_url ?? '',
  deadline: existing?.deadline ?? '',
  registration_status: existing?.registration_status ?? 'unknown',
  source_url: existing?.source_url ?? '',
  location: existing?.location ?? '',
  duration_label: existing?.duration_label ?? '',
  requirements: existing?.requirements ?? '',
  fee_type: existing?.fee_type ?? 'unknown',
  fee_amount: existing?.fee_type === 'paid' ? existing.fee_amount ?? '' : '',
  fee_currency: existing?.fee_currency ?? 'IDR',
})
const filtered = computed(() =>
  programs.filter((p) =>
    (p.title + ' ' + p.provider_name).toLowerCase().includes(term.value.toLowerCase()),
  ),
)

onMounted(async () => {
  if (route.path !== '/admin') return
  try {
    stats.value = await api('admin')
  } catch (e) {
    error.value = e.message
  }
})

function confirmDelete(program) {
  target.value = program
  dialog.value.showModal()
}

async function save(remove = false) {
  busy.value = true
  error.value = ''
  try {
    const method = remove ? 'DELETE' : existing ? 'PUT' : 'POST'
    await api('admin/programs', method, remove ? { id: target.value.id } : form.value)
    dialog.value?.close()
    await loadCatalog()
    await router.replace('/admin/program')
  } catch (e) {
    dialog.value?.close()
    error.value = e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page" :class="{ narrow: route.path !== '/admin/program' }">
    <p v-if="error" role="alert">{{ error }}</p>
    <template v-if="route.path === '/admin'">
      <h1>Dashboard admin</h1>
      <p>Kelola katalog EduPath IT.</p>
      <section v-if="stats">
        <div class="row">
          Program aktif <strong>{{ stats.programs }}</strong>
        </div>
        <div class="row">
          Jalur karier <strong>{{ stats.paths }}</strong>
        </div>
        <div class="row">
          Menunggu kurasi <strong>{{ stats.pending }}</strong>
        </div>
      </section>
      <RouterLink class="btn" to="/admin/program">Kelola program</RouterLink>
    </template>
    <template v-else-if="route.path === '/admin/program'">
      <RouterLink class="link" to="/admin">← Dashboard admin</RouterLink>
      <div class="sec-h">
        <h1>Kelola program</h1>
        <RouterLink class="btn" to="/admin/program/baru">Tambah program</RouterLink>
      </div>
      <input
        type="search"
        v-model="term"
        aria-label="Cari program"
        placeholder="Cari program atau penyedia"
      />
      <section>
        <p v-if="!filtered.length">Tidak ada program yang cocok.</p>
        <div v-for="p in filtered" :key="p.id" class="row">
          <div>
            <strong>{{ p.title }}</strong
            ><br />{{ p.provider_name }} · {{ p.category }}
          </div>
          <div class="actions">
            <RouterLink class="outline" :to="'/admin/program/' + p.id">Edit</RouterLink>
            <button class="bare danger" @click="confirmDelete(p)">Hapus</button>
          </div>
        </div>
      </section>
      <dialog ref="dialog" aria-labelledby="confirm-title">
        <h2 id="confirm-title">Hapus program?</h2>
        <p>{{ target?.title }} akan diarsipkan dan tidak lagi muncul di katalog.</p>
        <div class="actions">
          <button class="outline" @click="dialog.close()">Batal</button>
          <button class="btn" :disabled="busy" @click="save(true)">Hapus program</button>
        </div>
      </dialog>
    </template>
    <NotFoundView v-else-if="route.params.id && !existing" />
    <template v-else>
      <h1>{{ existing ? 'Edit program' : 'Tambah program' }}</h1>
      <form class="stack" @submit.prevent="save()">
        <label>Nama program<input v-model.trim="form.title" required maxlength="200" /></label>
        <label>Penyedia<input v-model.trim="form.provider_name" required maxlength="150" /></label>
        <label
          >Kategori<input
            v-model.trim="form.category"
            required
            maxlength="50"
            placeholder="Kursus, pelatihan, bootcamp"
        /></label>
        <fieldset>
          <legend>Jalur terkait</legend>
          <label v-for="path in pathways" :key="path.id">
            <input type="checkbox" v-model="form.paths" :value="path.id" />{{ path.name }}
          </label>
        </fieldset>
        <label
          >Mode belajar
          <select v-model="form.mode">
            <option>online</option>
            <option>offline</option>
            <option>hybrid</option>
          </select>
        </label>
        <label>Deskripsi<textarea v-model.trim="form.description" rows="5" required /></label>
        <label>Lokasi<input v-model.trim="form.location" maxlength="150" /></label>
        <label>Durasi<input v-model.trim="form.duration_label" maxlength="100" placeholder="8 minggu" /></label>
        <label>Persyaratan<textarea v-model.trim="form.requirements" rows="3" /></label>
        <label>Biaya
          <select v-model="form.fee_type">
            <option value="unknown">Belum diketahui</option>
            <option value="free">Gratis</option>
            <option value="paid">Berbayar</option>
          </select>
        </label>
        <template v-if="form.fee_type === 'paid'">
          <label>Nominal (opsional)<input type="number" min="0.01" step="0.01" v-model="form.fee_amount" /></label>
          <label>Mata uang<input v-model.trim="form.fee_currency" maxlength="3" pattern="[A-Z]{3}" /></label>
        </template>
        <label>Sumber resmi<input type="url" v-model.trim="form.source_url" placeholder="https://" /></label>
        <label>Status pendaftaran
          <select v-model="form.registration_status">
            <option value="unknown">Belum diketahui</option>
            <option value="upcoming">Belum dibuka</option>
            <option value="open">Dibuka</option>
            <option value="closed">Ditutup</option>
          </select>
        </label>
        <label
          >Tautan pendaftaran<input
            type="url"
            v-model.trim="form.registration_url"
            placeholder="https://"
        /></label>
        <label>Batas pendaftaran<input type="date" v-model="form.deadline" /></label>
        <div class="actions">
          <button class="btn" :disabled="busy">Simpan program</button>
          <RouterLink class="outline" to="/admin/program">Batal</RouterLink>
        </div>
        <p v-if="error" role="alert">{{ error }}</p>
      </form>
    </template>
  </div>
</template>

<style scoped>
dialog {
  color: var(--ink);
  background: var(--surface);
  width: min(90%, 420px);
  padding: 2rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}
dialog::backdrop {
  background: rgb(10 20 40 / 50%);
}
fieldset {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 225px), 1fr));
  gap: 0.75rem;
  padding: 1rem;
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: var(--control-radius);
}
fieldset label {
  display: flex;
}
</style>
