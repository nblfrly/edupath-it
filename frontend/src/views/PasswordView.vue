<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../services/api'
import { user } from '../services/session'

const router = useRouter()
const current = ref('')
const next = ref('')
const confirmation = ref('')
const busy = ref(false)
const error = ref('')

async function save() {
  if (busy.value) return
  if (confirmation.value !== next.value) {
    error.value = 'Konfirmasi kata sandi tidak cocok.'
    return
  }
  busy.value = true
  error.value = ''
  try {
    await api('password', 'PUT', { password: current.value, newPassword: next.value })
    user.value = null
    await router.replace('/masuk?changed=1')
  } catch (e) {
    error.value = e.message
  } finally {
    current.value = ''
    busy.value = false
  }
}
</script>

<template>
  <div class="page narrow">
    <h1>Ganti kata sandi</h1>
    <p>Setelah disimpan, kamu perlu masuk kembali di semua perangkat.</p>
    <form class="stack" @submit.prevent="save">
      <label>Kata sandi saat ini
        <input type="password" autocomplete="current-password" required v-model="current" />
      </label>
      <label>Kata sandi baru
        <input type="password" autocomplete="new-password" required minlength="15" maxlength="72" v-model="next" />
        <small class="muted">Gunakan minimal 15 karakter dan hindari sandi yang dipakai di akun lain. Batas maksimal 72 byte.</small>
      </label>
      <label>Konfirmasi kata sandi baru
        <input type="password" autocomplete="new-password" required v-model="confirmation" />
      </label>
      <p v-if="error" role="alert">{{ error }}</p>
      <div class="actions">
        <button class="btn" :disabled="busy">{{ busy ? 'Menyimpan…' : 'Simpan kata sandi' }}</button>
        <RouterLink class="outline" to="/">Batal</RouterLink>
      </div>
    </form>
  </div>
</template>
