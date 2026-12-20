<script setup>
import { pathways } from '../services/demo.js'
</script>

<template>
  <div class="wrap">
    <h1>Jalur karier IT</h1>
    <div class="grid g3">
      <RouterLink v-for="path in pathways" :key="path.id" class="card" :to="'/jalur/' + path.slug">
        <h2>{{ path.name }}</h2>
        {{ path.description }}
      </RouterLink>
    </div>
  </div>
</template>
