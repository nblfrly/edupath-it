<script setup>
import { useRoute } from 'vue-router'
import { external, programs } from '../services/catalog'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const item = programs.find((p) => p.id === Number(route.params.id))
const url = external(item?.registration_url) || external(item?.source_url)
const closed =
  item?.registration_status === 'closed' ||
  (item?.deadline && item.deadline < new Date().toISOString().slice(0, 10))
</script>

<template>
  <div v-if="item" class="page narrow">
    <RouterLink class="link" to="/program">← Semua program</RouterLink>
    <h1>{{ item.title }}</h1>
    <p>{{ item.category }} / {{ item.provider_name }}</p>
    <section class="panel">
      <h2>Tentang program</h2>
      <p>{{ item.description }}</p>
    </section>
    <section>
      <div class="row">{{ item.mode }} {{ item.location }} {{ item.duration_label }}</div>
      <div v-if="item.requirements" class="row">{{ item.requirements }}</div>
      <div v-if="item.fee_type !== 'unknown'" class="row">
        {{ item.fee_type === 'free' ? 'Gratis' : 'Berbayar' }} {{ item.fee_currency }}
        {{ Number(item.fee_amount) || '' }}
      </div>
      <div v-if="item.deadline" class="row">Batas pendaftaran {{ item.deadline }}</div>
      <div class="row">
        <RouterLink
          v-for="path in item.pathways"
          :key="path.id"
          class="link"
          :to="'/jalur/' + path.slug"
        >
          {{ path.name }} →
        </RouterLink>
      </div>
      <p v-if="closed">Pendaftaran sudah ditutup.</p>
      <a v-else-if="url" class="btn" :href="url" rel="noopener noreferrer" target="_blank"
        >Buka situs penyedia ↗</a
      >
      <p v-else>Belum ada tautan pendaftaran resmi.</p>
    </section>
  </div>
  <NotFoundView v-else />
</template>

<style scoped>
h1 {
  margin-top: 1.5rem;
}
.panel p {
  white-space: pre-line;
}
</style>
