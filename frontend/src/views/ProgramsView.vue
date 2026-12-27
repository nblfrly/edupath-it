<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ProgramList from '../components/ProgramList.vue'
import SearchBar from '../components/SearchBar.vue'
import { programs } from '../services/catalog'

const route = useRoute()
const category = computed(() => route.query.category ?? '')
const categories = computed(() => [...new Set(programs.map((p) => p.category))])
const results = computed(() => {
  const term = String(route.query.q ?? '').toLowerCase()
  return programs.filter((p) => {
    if (category.value && p.category !== category.value) return false
    if (route.query.pathway && !p.pathways.some((path) => path.slug === route.query.pathway))
      return false
    const fields = [
      p.title,
      p.provider_name,
      p.category,
      ...p.pathways.flatMap((path) => [path.name, ...path.topics.map((t) => t.name)]),
    ]
    return fields.some((name) => name.toLowerCase().includes(term))
  })
})
</script>

<template>
  <div class="page">
    <h1>Cari program belajar</h1>
    <p>Temukan kursus, bootcamp, dan pelatihan.</p>
    <SearchBar />
    <div class="actions">
      <button
        v-for="option in ['', ...categories]"
        :key="option"
        class="outline"
        :aria-pressed="option === category"
        @click="$router.push({ query: { ...route.query, category: option || undefined } })"
      >
        {{ option || 'Semua' }}
      </button>
    </div>
    <section>
      <p role="status">{{ results.length }} program ditemukan</p>
      <ProgramList :programs="results" />
    </section>
  </div>
</template>
