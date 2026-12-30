<script setup>
import AppIcon from './AppIcon.vue'
import { registrationClosed } from '../services/catalog'

defineProps({ programs: { type: Array, required: true } })
</script>

<template>
  <div v-if="programs.length" class="grid g3">
    <RouterLink
      v-for="program in programs"
      :key="program.id"
      class="card"
      :to="'/program/' + program.id"
    >
      <span class="eyebrow">{{ program.category }}</span>
      <h3>{{ program.title }}</h3>
      <p>{{ program.provider_name }}</p>
      <small v-if="registrationClosed(program)">Pendaftaran ditutup</small>
      <small v-else-if="program.deadline">Batas pendaftaran {{ program.deadline }}</small>
      <div class="row">
        {{ program.mode }}
        <span class="link actions">Lihat detail <AppIcon name="arrow-right" :size="16" /></span>
      </div>
    </RouterLink>
  </div>
  <p v-else role="status">
    Tidak ada program yang cocok. <RouterLink class="link" to="/program">Lihat semua</RouterLink>
  </p>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  padding: 1.25rem;
}

h3 {
  margin: 1rem 0 0.375rem;
  font-size: 1.1875rem;
}

.row {
  margin-top: auto;
  padding: 1rem 0 0;
  font-size: 0.875rem;
  text-transform: capitalize;
}
</style>
