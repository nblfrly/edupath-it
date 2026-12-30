<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { pathways } from '../services/catalog'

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
    query: {
      q: term.value.trim() || undefined,
      pathway: slug.value || undefined,
      category: route.query.category,
    },
  })
}
</script>

<template>
  <form role="search" @submit.prevent="search">
    <div class="search">
      <AppIcon name="search" :size="20" />
      <input
        v-model="term"
        type="search"
        aria-label="Cari program"
        placeholder="Cari jalur atau program"
      />
      <button class="btn">Cari</button>
    </div>
    <select v-model="slug" aria-label="Jalur karier" @change="search">
      <option value="">Semua jalur IT</option>
      <option v-for="path in pathways" :key="path.id" :value="path.slug">{{ path.name }}</option>
    </select>
  </form>
</template>

<style scoped>
form {
  display: flex;
  align-items: stretch;
  gap: 1rem;
  flex-wrap: wrap;
  margin: 2rem 0;
}
form .search {
  flex: 1 1 60%;
  margin: 0;
  min-width: min(100%, 300px);
}
form select {
  max-width: 300px;
}

@media (max-width: 880px) {
  form .search,
  form select {
    flex-basis: 100%;
    max-width: none;
  }
}
</style>
