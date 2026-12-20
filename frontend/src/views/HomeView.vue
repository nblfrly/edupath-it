<script setup>
import SearchBar from '../components/SearchBar.vue'
import ProgramList from '../components/ProgramList.vue'
import { pathways, programs } from '../services/demo.js'
</script>

<template>
  <section class="hero">
    <div class="in">
      <h1>Temukan program belajar IT yang sesuai jalur kariermu</h1>
      <p class="lead">Jelajahi bootcamp, beasiswa, dan pelatihan dari berbagai penyedia.</p>
      <SearchBar />
    </div>
  </section>
  <div class="wrap">
    <div class="sec-h">
      <h2>Jalur karier IT</h2>
      <RouterLink to="/jalur">Semua jalur →</RouterLink>
    </div>
    <div class="grid g4">
      <RouterLink
        v-for="pathway in pathways.slice(0, 4)"
        :key="pathway.id"
        class="card"
        :to="'/jalur/' + pathway.slug"
      >
        <h3>{{ pathway.name }}</h3>
        {{ pathway.description }}
      </RouterLink>
    </div>
    <div class="sec-h">
      <h2>Direktori program</h2>
      <RouterLink to="/program">Semua program →</RouterLink>
    </div>
    <ProgramList :programs="programs.slice(0, 6)" />
  </div>
</template>

<style scoped>
.hero {
  background: var(--surface);
  border-bottom: 1px solid var(--line);
  padding: 3rem var(--page-gutter);
}

.hero .in {
  max-width: var(--content-width);
  margin: 0 auto;
}

.hero p.lead {
  max-width: 60ch;
  color: var(--muted);
}

.g4 {
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
}

@media (max-width: 480px) {
  .g4 {
    grid-template-columns: 1fr;
  }
}
</style>
