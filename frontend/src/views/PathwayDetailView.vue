<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { pathways, programs } from '../services/demo.js'
import ProgramList from '../components/ProgramList.vue'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const path = computed(() => pathways.find((pathway) => pathway.slug === route.params.slug))
const relatedPrograms = computed(() =>
  programs.filter((program) => program.pathways.includes(path.value)),
)
</script>

<template>
  <div v-if="path" class="wrap">
    <RouterLink class="crumb" to="/jalur">← Semua jalur</RouterLink>
    <h1>{{ path.name }}</h1>
    <p>{{ path.description }}</p>
    <h2>Program terkait</h2>
    <ProgramList :programs="relatedPrograms" />
  </div>
  <NotFoundView v-else />
</template>
