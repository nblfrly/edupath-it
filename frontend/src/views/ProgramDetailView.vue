<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { programs } from '../services/demo.js'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const program = computed(() => programs.find((item) => String(item.id) === route.params.id))
</script>

<template>
  <div v-if="program" class="wrap">
    <RouterLink class="crumb" to="/program">← Semua program</RouterLink>
    <h1>{{ program.title }}</h1>
    <p>{{ program.provider_name }} · {{ program.category }} · Data simulasi</p>
    <p>{{ program.description }}</p>
    <RouterLink
      v-for="path in program.pathways"
      :key="path.id"
      class="tag"
      :to="'/jalur/' + path.slug"
      >{{ path.name }}</RouterLink
    >
  </div>
  <NotFoundView v-else />
</template>
