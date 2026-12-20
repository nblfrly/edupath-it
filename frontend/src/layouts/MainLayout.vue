<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const menuOpen = ref(false)
const menuButton = ref(null)
const route = useRoute()

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

function closeMenu() {
  menuOpen.value = false
  menuButton.value?.focus()
}
</script>

<template>
  <header class="nav" @keydown.esc="closeMenu">
    <RouterLink class="logo" to="/">EduPath IT</RouterLink>
    <button
      ref="menuButton"
      class="burger"
      aria-controls="menu"
      :aria-expanded="menuOpen"
      @click="menuOpen = !menuOpen"
    >
      Menu
    </button>
    <nav id="menu" :class="{ open: menuOpen }" @click="menuOpen = false">
      <RouterLink to="/program">Program</RouterLink>
      <RouterLink to="/jalur">Jalur Karier IT</RouterLink>
      <RouterLink to="/review-cv">Review CV AI</RouterLink>
      <span class="grow"></span>
      <RouterLink class="btn ghost sm" to="/masuk">Masuk</RouterLink>
      <RouterLink class="btn sm" to="/daftar">Daftar</RouterLink>
    </nav>
  </header>
  <main><RouterView /></main>
  <footer class="foot">
    <div>
      <strong>EduPath IT</strong>
      <p>Direktori program dan panduan jalur karier IT.</p>
    </div>
    <RouterLink to="/">Kembali ke beranda</RouterLink>
  </footer>
</template>

<style scoped>
.nav {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.8rem var(--page-gutter);
  background: var(--surface);
  border-bottom: 1px solid var(--line);
  position: sticky;
  top: 0;
  z-index: 10;
}

.nav nav {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex: 1;
}

.nav nav a:not(.btn) {
  color: var(--muted);
}

.nav nav a:not(.btn):hover {
  color: var(--ink);
}

.logo {
  font-weight: 800;
  font-size: 1.1rem;
}

.burger {
  cursor: pointer;
  display: none;
  margin-left: auto;
  background: none;
  border: 0;
  font-size: 1.4rem;
}

.foot {
  background: var(--dark);
  color: var(--footer-text);
  padding: 2rem var(--page-gutter);
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: 3rem;
}

.foot strong {
  color: var(--surface);
}

.grow {
  flex: 1;
}

.btn.ghost {
  background: var(--surface);
  color: var(--primary);
}

.btn.ghost:hover {
  background: var(--button-hover);
}

.btn.sm {
  padding: 0.35rem 0.8rem;
  font-size: 0.88rem;
}

main {
  flex: 1;
}

.foot a:focus-visible {
  outline-color: var(--surface);
}

@media (max-width: 820px) {
  .burger {
    display: block;
  }

  .nav nav {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: var(--surface);
    flex-direction: column;
    align-items: stretch;
    padding: 1rem var(--page-gutter);
    border-bottom: 1px solid var(--line);
  }

  .nav nav.open {
    display: flex;
  }
}
</style>
