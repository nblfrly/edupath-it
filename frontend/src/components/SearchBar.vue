<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { pathways } from '../services/demo.js'

const route = useRoute()
const router = useRouter()
const term = ref('')
const slug = ref('')

watch(
  () => route.query,
  (query) => {
    term.value = String(query.q ?? '')
    slug.value = String(query.pathway ?? '')
  },
  { immediate: true },
)

function search() {
  router.push({
    path: '/program',
    query: { q: term.value.trim() || undefined, pathway: slug.value || undefined },
  })
}
</script>

<template>
  <form class="search" role="search" @submit.prevent="search">
    <input
      v-model="term"
      type="search"
      aria-label="Cari program"
      placeholder="Program atau penyedia"
    />
    <select v-model="slug" aria-label="Jalur karier">
      <option value="">Semua jalur IT</option>
      <option v-for="path in pathways" :key="path.id" :value="path.slug">{{ path.name }}</option>
    </select>
    <button class="btn">Cari</button>
  </form>
</template>

<style scoped>
.search {
  display: flex;
  gap: 0.5rem;
  max-width: 760px;
  flex-wrap: wrap;
}

.search input,
.search select {
  font: inherit;
  font-size: 1rem;
  width: 100%;
  padding: 0.55rem 0.7rem;
  border: 1px solid var(--field-border);
  border-radius: var(--control-radius);
  background: var(--surface);
}

.search input {
  flex: 2;
  min-width: 200px;
}

.search select {
  flex: 1;
  min-width: 140px;
}

.search .btn {
  flex: 0;
}

@media (max-width: 480px) {
  .search input,
  .search select,
  .search .btn {
    flex-basis: 100%;
  }
}
</style>
