<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import { user, isAdmin } from '../services/session'
import { api } from '../services/api'

const route = useRoute()
const router = useRouter()
const account = ref(null)
const error = ref('')

async function logout() {
  try {
    await api('session', 'DELETE')
    user.value = null
    await router.replace('/')
  } catch (e) {
    error.value = e.message
  }
}
const names = computed(() => user.value?.name.trim().split(/\s+/) ?? [])
const initials = computed(() =>
  names.value
    .slice(0, 2)
    .map((name) => name[0])
    .join('')
    .toUpperCase(),
)
const menuOpen = ref(false)
const menuButton = ref(null)
const dark = ref(localStorage.getItem('theme') === 'dark')

watch(
  dark,
  (enabled) => {
    const theme = enabled ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  },
  { immediate: true },
)

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
    if (account.value) account.value.open = false
  },
)

function closeMenu() {
  menuOpen.value = false
  menuButton.value.focus()
}
</script>

<template>
  <header @keydown.esc="closeMenu">
    <div class="bar">
      <RouterLink class="logo" to="/" aria-label="EduPath IT">
        <svg aria-hidden="true"><use href="/images/logo.svg#wordmark" /></svg>
      </RouterLink>
      <button
        ref="menuButton"
        class="burger"
        aria-controls="menu"
        :aria-expanded="menuOpen"
        aria-label="Menu utama"
        @click="menuOpen = !menuOpen"
      >
        <AppIcon name="x" v-if="menuOpen" />
        <AppIcon name="menu" v-else />
      </button>
      <nav id="menu" :class="{ open: menuOpen }" @click="menuOpen = false">
        <RouterLink to="/jalur">Roadmap</RouterLink>
        <RouterLink to="/program">Program</RouterLink>
        <RouterLink to="/review-cv">Review CV</RouterLink>
        <RouterLink v-if="user" to="/progres">Progres</RouterLink>
        <RouterLink v-else class="mobile-register" to="/daftar">Daftar</RouterLink>
        <template v-if="user">
          <RouterLink class="mobile-register" to="/riwayat">Riwayat review</RouterLink>
          <RouterLink v-if="isAdmin" class="mobile-register" to="/admin"
            >Admin</RouterLink
          >
          <RouterLink class="mobile-register" to="/kata-sandi">Ganti kata sandi</RouterLink>
          <button class="bare mobile-register" @click="logout">Keluar</button>
        </template>
      </nav>
      <button
        class="theme"
        :aria-label="dark ? 'Gunakan tema terang' : 'Gunakan tema gelap'"
        @click="dark = !dark"
      >
        <AppIcon name="sun" v-if="dark" :size="20" />
        <AppIcon name="moon" v-else :size="20" />
      </button>
      <details
        v-if="user"
        ref="account"
        class="account"
        @keydown.esc.stop="account.open = false"
        @focusout="!account.contains($event.relatedTarget) && (account.open = false)"
      >
        <summary class="profile" :title="user.name">
          <span aria-hidden="true">{{ initials }}</span>
          <strong>{{ names[0] }}</strong>
        </summary>
        <div class="dropdown">
          <RouterLink v-if="isAdmin" to="/admin">Dashboard admin</RouterLink>
          <RouterLink to="/riwayat">Riwayat review</RouterLink>
          <RouterLink to="/kata-sandi">Ganti kata sandi</RouterLink>
          <button class="bare" @click="logout">Keluar</button>
        </div>
      </details>
      <template v-else>
        <RouterLink class="login" to="/masuk">Masuk</RouterLink>
        <RouterLink class="btn register" to="/daftar">Daftar</RouterLink>
      </template>
    </div>
  </header>
  <p v-if="error" role="alert">{{ error }}</p>
  <main><RouterView :key="route.path" /></main>
  <footer>
    <RouterLink to="/">EduPath IT</RouterLink>
    <RouterLink to="/review-cv">Review CV <AppIcon name="arrow-right" :size="16" /></RouterLink>
  </footer>
</template>

<style scoped>
header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--surface);
  border-bottom: 1px solid var(--line);
}

.bar,
footer {
  display: flex;
  align-items: center;
  width: min(var(--content-width), 90%);
  margin: auto;
  font-weight: 600;
}

.bar {
  height: calc(var(--header-height) - 1px);
  gap: clamp(1rem, 3vw, 2.5rem);
}

.logo {
  font-size: 1.375rem;
  font-weight: 700;
  white-space: nowrap;
}

.logo svg {
  display: block;
  width: 5.254em;
  height: 1.55em;
}

.theme,
nav a:hover,
nav .router-link-active,
footer a:last-child {
  color: var(--primary);
}

nav {
  display: flex;
  gap: clamp(1.5rem, 5vw, 4.25rem);
  margin-left: clamp(0px, 12vw - 5rem, 5rem);
  color: var(--muted);
}

button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  background: none;
  color: inherit;
  border: 0;
  cursor: pointer;
}

.theme {
  margin-left: auto;
  border-radius: 50%;
}

.theme:hover {
  background: var(--avatar);
}

@media (prefers-reduced-motion: no-preference) {
  .theme .icon {
    animation: turn 260ms ease-out;
  }
  .account[open] .dropdown,
  nav.open {
    animation: reveal 180ms ease-out;
    box-shadow: 0 12px 24px #09193912;
  }
}

@keyframes turn {
  from { rotate: -55deg; scale: 0.75; }
}

@keyframes reveal {
  from { opacity: 0; translate: 0 -6px; }
}

@media (min-width: 901px) {
  nav a {
    position: relative;
  }
  nav a::after {
    content: '';
    position: absolute;
    inset: auto 0 -7px;
    height: 2px;
    background: currentColor;
    scale: 0 1;
    transform-origin: left;
  }
  nav a:is(:hover, .router-link-active)::after {
    scale: 1;
  }
}

@media (prefers-reduced-motion: no-preference) {
  nav a::after {
    transition: scale 180ms ease-out;
  }
}

.account {
  position: relative;
}

.dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 0.75rem);
  display: grid;
  justify-items: start;
  width: 210px;
  padding: 1.25rem;
  gap: 1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.profile {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.profile span {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--avatar);
  color: var(--primary);
  font-size: 0.875rem;
}

.profile strong {
  max-width: 10vw;
  overflow: hidden;
  text-overflow: ellipsis;
}

.burger,
.mobile-register {
  display: none;
}

.register {
  width: 108px;
  font-size: 0.875rem;
  line-height: 1.65;
}

main {
  flex: 1;
}

footer {
  justify-content: space-between;
  border-top: 1px solid var(--line);
  padding: 2rem 0;
  margin-top: 2rem;
}

footer a:last-child {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

@media (max-width: 900px) {
  .bar {
    gap: 0.5rem;
  }

  .burger {
    display: grid;
    order: 1;
    margin-right: -12px;
  }

  .register,
  nav,
  .account {
    display: none;
  }

  .mobile-register {
    display: block;
  }

  .login {
    padding: 0.7rem 1.125rem;
    background: var(--button);
    color: white;
    border-radius: var(--control-radius);
    font-size: 0.875rem;
  }

  nav.open {
    position: absolute;
    inset: 100% 0 auto;
    display: grid;
    margin: 0;
    padding: 1rem 5%;
    background: var(--surface);
    border-bottom: 1px solid var(--line);
    gap: 1rem;
  }
}
</style>
