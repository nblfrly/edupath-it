<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ProgramList from '../components/ProgramList.vue'
import SearchBar from '../components/SearchBar.vue'
import { programs } from '../services/demo.js'

const route = useRoute()
const results = computed(() => {
  const term = String(route.query.q ?? '').toLowerCase()
  const slug = route.query.pathway

  return programs.filter((program) => {
    if (slug && !program.pathways.some((pathway) => pathway.slug === slug)) {
      return false
    }

    const names = [
      program.title,
      program.provider_name,
      ...program.pathways.map((pathway) => pathway.name),
    ]
    return names.some((name) => name.toLowerCase().includes(term))
  })
})
</script>

<template>
  <div class="wrap">
    <h1>Direktori program</h1>
    <SearchBar />
    <h2 class="sec-h">Hasil pencarian</h2>
    <ProgramList :programs="results" />
  </div>
</template>
