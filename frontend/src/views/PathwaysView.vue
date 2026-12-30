<script setup>
import { computed, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { pathways } from '../services/catalog'

const term = ref('')
const results = computed(() =>
  pathways.filter((path) =>
    [path.name, ...path.topics.map((t) => t.name)]
      .join(' ')
      .toLowerCase()
      .includes(term.value.trim().toLowerCase()),
  ),
)
</script>

<template>
  <div class="page">
    <h1>Pilih jalur karier</h1>
    <p>Temukan bidang yang ingin kamu pelajari.</p>
    <form class="search" role="search" @submit.prevent="$refs.list.focus()">
      <AppIcon name="search" :size="20" />
      <input
        v-model="term"
        type="search"
        aria-label="Cari jalur atau skill"
        placeholder="Cari jalur atau skill"
      />
      <button class="btn">Cari</button>
    </form>
    <div ref="list" tabindex="-1" class="grid g3">
      <RouterLink v-for="path in results" :key="path.id" class="row" :to="'/jalur/' + path.slug">
        <AppIcon name="route" :size="20" />
        <div>
          <h3>{{ path.name }}</h3>
          <small class="muted">{{ path.skills }}</small>
        </div>
        <AppIcon name="arrow-up-right" :size="20" />
      </RouterLink>
    </div>
    <p v-if="!results.length" role="status">Jalur tidak ditemukan. Coba kata kunci lain.</p>
  </div>
</template>

<style scoped>
.row {
  align-items: start;
  color: var(--primary);
}
.row div {
  flex: 1;
}
h3 {
  color: var(--ink);
}
.row:hover h3 {
  text-decoration: underline;
}
</style>
