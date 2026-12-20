<script setup>
defineProps({ programs: { type: Array, required: true } })
</script>

<template>
  <p class="mute" role="status">{{ programs.length }} program contoh · Data simulasi</p>
  <div v-if="programs.length" class="grid g3">
    <RouterLink
      v-for="program in programs"
      :key="program.id"
      class="card"
      :to="'/program/' + program.id"
    >
      <span class="tag">{{ program.category }}</span>
      <h3>{{ program.title }}</h3>
      <span>{{ program.provider_name }}</span>
    </RouterLink>
  </div>
  <p v-else>
    Tidak ada program yang cocok.
    <RouterLink class="more" to="/program">Lihat semua program</RouterLink>
  </p>
</template>

<style scoped>
.mute {
  color: var(--muted);
}
</style>
