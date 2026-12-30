<script setup>
import AppIcon from '../components/AppIcon.vue'
import StudyProgress from '../components/StudyProgress.vue'
import { progress } from '../services/session'
</script>

<template>
  <div class="page narrow">
    <h1>Progres saya</h1>
    <p v-if="!progress.length">Kamu belum mengikuti jalur belajar.</p>
    <RouterLink class="link" to="/jalur">Pilih jalur karier</RouterLink>
    <div v-for="entry in progress" :key="entry.path.id">
      <StudyProgress :entry="entry" />
      <RouterLink
        v-for="topic in entry.path.topics"
        :key="topic.id"
        class="row"
        :to="{ path: '/jalur/' + entry.path.slug, query: { topik: topic.id } }"
      >
        <span class="actions">
          <AppIcon name="check" v-if="entry.done.includes(topic)" :size="18" />
          <AppIcon name="circle" v-else :size="16" />
          {{ topic.name }}
        </span>
        <span class="muted">{{ entry.done.includes(topic) ? 'Selesai' : 'Buka topik' }}</span>
      </RouterLink>
    </div>
  </div>
</template>
