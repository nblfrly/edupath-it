<script setup>
import AppIcon from '../components/AppIcon.vue'
import { computed } from 'vue'
import { user, progress } from '../services/session'
import { pathways, programs, registrationClosed } from '../services/catalog'
import StudyProgress from '../components/StudyProgress.vue'
import ProgramList from '../components/ProgramList.vue'

const latest = computed(() => progress.value[0])
const related = computed(() =>
  programs.filter((p) => !registrationClosed(p) && p.pathways.includes(latest.value.path)).slice(0, 3),
)
const other = computed(() =>
  pathways.filter((p) => !progress.value.some((item) => item.path === p)).slice(0, 3),
)
</script>

<template>
  <div class="page">
    <p class="eyebrow">Halo, {{ user.name.split(' ')[0] }}.</p>
    <h1>Lanjutkan dari topik terakhir.</h1>
    <StudyProgress :entry="latest" />
    <div class="sec-h">
      <h2>Program belajar</h2>
      <RouterLink class="link" to="/program">Lihat semua <AppIcon name="arrow-right" :size="16" /></RouterLink>
    </div>
    <ProgramList :programs="related" />
    <section v-if="other.length">
      <h2>Jalur lainnya</h2>
      <div class="grid g3">
        <RouterLink v-for="path in other" :key="path.id" class="row" :to="'/jalur/' + path.slug">
          <strong>{{ path.name }}</strong>
          <span class="muted">{{ path.skills }}</span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
