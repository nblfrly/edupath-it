<script setup>
import AppIcon from '../components/AppIcon.vue'
import { useRoute } from 'vue-router'
import { external, programs, registrationClosed } from '../services/catalog'
import NotFoundView from './NotFoundView.vue'

const route = useRoute()
const item = programs.find((p) => p.id === Number(route.params.id))
const source = external(item?.source_url)
const closed = item && registrationClosed(item)
const upcoming = item?.registration_status === 'upcoming'
const registration = closed || upcoming ? null : external(item?.registration_url)
const url = registration || source
</script>

<template>
  <div v-if="item" class="page narrow">
    <RouterLink class="link" to="/program"><AppIcon name="arrow-left" :size="16" /> Semua program</RouterLink>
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
          {{ path.name }} <AppIcon name="arrow-right" :size="16" />
        </RouterLink>
      </div>
      <p v-if="closed">Pendaftaran sudah ditutup.</p>
      <p v-else-if="upcoming">Pendaftaran belum dibuka.</p>
      <div v-if="url" class="actions">
        <a class="btn" :href="url" rel="noopener noreferrer" target="_blank">
          {{ registration ? 'Buka pendaftaran' : 'Lihat informasi program' }} <AppIcon name="arrow-up-right" :size="16" />
        </a>
        <a v-if="source && source !== url" class="link" :href="source" rel="noopener noreferrer" target="_blank">
          Syarat dan ketentuan <AppIcon name="arrow-up-right" :size="16" />
        </a>
      </div>
      <p v-else-if="!closed && !upcoming">Belum ada tautan pendaftaran resmi.</p>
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
