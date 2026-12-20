<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../services/api'
import { user } from '../services/session'

const route = useRoute()
const router = useRouter()
const register = computed(() => route.path === '/daftar')
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  busy.value = true
  error.value = ''
  try {
    const result = await api(register.value ? 'users' : 'session', 'POST', {
      name: name.value,
      email: email.value,
      password: password.value,
    })
    user.value = result.user
    const target = route.query.next
    const home = user.value.role === 'admin' ? '/admin' : '/'
    await router.replace(typeof target === 'string' && /^\/[a-z]/.test(target) ? target : home)
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="page narrow">
    <h1>{{ register ? 'Daftar' : 'Masuk' }}</h1>
    <form class="stack" @submit.prevent="submit">
      <label v-if="register"
        >Nama lengkap
        <input
          v-model.trim="name"
          required
          maxlength="100"
          autocomplete="name"
          placeholder="Nama kamu"
        />
      </label>
      <label
        >Email
        <input
          v-model.trim="email"
          required
          type="email"
          autocomplete="email"
          placeholder="nama@email.com"
        />
      </label>
      <label
        >Kata sandi
        <input
          v-model="password"
          required
          type="password"
          :minlength="register ? 8 : 1"
          :autocomplete="register ? 'new-password' : 'current-password'"
          :placeholder="register ? 'Minimal 8 karakter' : 'Masukkan kata sandi'"
        />
      </label>
      <p v-if="error" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">{{ register ? 'Daftar' : 'Masuk' }}</button>
      <RouterLink class="link" :to="{ path: register ? '/masuk' : '/daftar', query: route.query }">
        {{ register ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar' }}
      </RouterLink>
    </form>
  </div>
</template>
