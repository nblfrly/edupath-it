<script setup>
defineProps({ entry: { type: Object, required: true } })
</script>

<template>
  <section class="panel">
    <h2>{{ entry.path.name }}</h2>
    <div class="actions">
      {{ entry.done.length }} dari {{ entry.path.topics.length }} topik selesai
      <strong>{{ entry.percent }}%</strong>
    </div>
    <progress :value="entry.percent" max="100" :aria-label="entry.path.name" />
    <div class="actions">
      <span>{{ entry.next ? 'Berikutnya · ' + entry.next.name : 'Semua topik selesai' }}</span>
      <RouterLink class="btn" :to="'/jalur/' + entry.path.slug">
        {{ entry.next ? 'Lanjutkan belajar' : 'Tinjau kembali' }}
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.actions {
  justify-content: space-between;
}
strong {
  color: var(--primary);
}
</style>
