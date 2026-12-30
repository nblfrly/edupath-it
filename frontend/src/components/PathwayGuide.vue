<script setup>
import AppIcon from './AppIcon.vue'
import { pathways } from '../services/catalog'

const interests = {
  'frontend-developer': 'Membuat tampilan web',
  'backend-developer': 'Membangun API dan database',
  'data-analyst': 'Mencari pola dalam data',
  'cybersecurity-analyst': 'Melindungi sistem dan jaringan',
  'ui-ux-designer': 'Merancang pengalaman pengguna',
  'cloud-engineer': 'Mengelola infrastruktur cloud',
}

const options = pathways.filter((path) => interests[path.slug])
</script>

<template>
  <details>
    <summary>
      <span>
        <strong>Belum yakin mau pilih apa?</strong>
        Mulai dari minat dan aktivitas favoritmu.
      </span>
      <span class="btn">Bantu saya memilih</span>
    </summary>
    <div class="grid g3">
      <RouterLink v-for="path in options" :key="path.id" :to="'/jalur/' + path.slug">
        {{ interests[path.slug] }}
        <span>{{ path.name }} <AppIcon name="arrow-up-right" :size="16" /></span>
      </RouterLink>
    </div>
  </details>
</template>

<style scoped>
details {
  width: min(90%, var(--content-width));
  margin: 0 auto 1.5rem;
  background: var(--panel);
  border-radius: var(--radius);
  font-size: 0.875rem;
}

summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.5rem;
  min-height: 120px;
  color: var(--muted);
  cursor: pointer;
}

strong {
  display: block;
  font-size: 1.25rem;
  color: var(--ink);
  margin-bottom: 0.5rem;
}

.btn {
  width: 200px;
  line-height: 1.7;
}

.grid {
  padding: 0 1.5rem 1.5rem;
}

a {
  border-top: 1px solid var(--line);
  padding-top: 1rem;
}

a span {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--primary);
  font-weight: 600;
}

a:hover span {
  text-decoration: underline;
}
</style>
