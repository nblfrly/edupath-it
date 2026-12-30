<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChartColumn,
  Cloud,
  CodeXml,
  Database,
  PenTool,
  Route,
  Search,
  ShieldCheck,
} from '@lucide/vue'
import { pathways, programs } from '../services/catalog'
import { user } from '../services/session'
import PathwayGuide from '../components/PathwayGuide.vue'

const router = useRouter()
const isNew = computed(() => user.value?.hasPathway === false)
const firstName = computed(() => user.value?.name.trim().split(/\s+/)[0])
const term = ref('')
const filter = ref('')
const mobile = window.matchMedia('(max-width: 600px)')
const compact = ref(mobile.matches)

function updateLayout() {
  compact.value = mobile.matches
}

mobile.addEventListener('change', updateLayout)
onUnmounted(() => mobile.removeEventListener('change', updateLayout))

const shortcuts = [
  ['Frontend', 'frontend-developer'],
  ['Cybersecurity', 'cybersecurity-analyst'],
  ['Data Analyst', 'data-analyst'],
  ['UI/UX', 'ui-ux-designer'],
]

const icons = {
  'cybersecurity-analyst': ShieldCheck,
  'frontend-developer': CodeXml,
  'backend-developer': Database,
  'data-analyst': ChartColumn,
  'ui-ux-designer': PenTool,
  'cloud-engineer': Cloud,
}

const careers = Object.keys(icons)
  .map((slug) => pathways.find((path) => path.slug === slug))
  .filter(Boolean)
const featured = programs.slice(0, 3)
const results = computed(() => {
  if (!filter.value) return careers
  const keyword = filter.value.toLowerCase()
  return pathways.filter((path) =>
    [path.name, path.description, ...path.topics.map((t) => t.name)].some((text) =>
      text?.toLowerCase().includes(keyword),
    ),
  )
})

function search() {
  const q = term.value.trim()
  if (isNew.value) {
    filter.value = q
    return
  }
  const career = pathways.find((path) => path.name.toLowerCase() === q.toLowerCase())
  if (career) {
    router.push('/jalur/' + career.slug)
  } else {
    router.push({ path: '/program', query: { q: q || undefined } })
  }
}
</script>

<template>
  <section :class="isNew ? 'welcome' : 'hero'">
    <template v-if="!isNew">
      <svg v-for="side in ['left', 'right']" :key="side" class="trail" :class="side"
        viewBox="0 0 200 420" aria-hidden="true">
        <path pathLength="1" d="M154 12H76Q54 12 54 34V152Q54 174 76 174H126Q148 174 148 196V270Q148 292 126 292H44Q22 292 22 314V408" />
        <circle cx="154" cy="12" r="5" />
        <circle cx="54" cy="94" r="8" />
        <circle cx="148" cy="236" r="6" />
        <circle cx="22" cy="408" r="5" />
      </svg>
    </template>
    <div>
      <template v-if="isNew">
        <p class="greeting">Selamat datang, {{ firstName }}.</p>
        <h1>{{ compact ? 'Mau belajar apa?' : 'Jalur apa yang ingin kamu pelajari?' }}</h1>
        <p>
          {{
            compact
              ? 'Pilih jalur untuk mulai belajar.'
              : 'Pilih satu jalur untuk melihat urutan materi dan sumber belajar.'
          }}
        </p>
      </template>
      <template v-else>
        <h1>Temukan jalur <span>karier IT-mu.</span></h1>
        <p>Pilih tujuan karier, pelajari skill yang kamu butuhkan, dan temukan program belajar.</p>
      </template>
      <form role="search" @submit.prevent="search">
        <Search :size="20" />
        <input
          v-model="term"
          type="search"
          @input="filter = ''"
          aria-label="Cari roadmap, skill, atau program belajar"
          :placeholder="
            compact ? 'Cari jalur atau skill' : 'Cari roadmap, skill, atau program belajar'
          "
        />
        <button class="btn">Cari</button>
      </form>
      <div v-if="!isNew" class="shortcuts">
        <RouterLink v-for="[label, slug] in shortcuts" :key="slug" :to="'/jalur/' + slug">
          {{ label }}<span v-if="label === 'Frontend'"> Developer</span>
        </RouterLink>
      </div>
    </div>
    <RouterLink v-if="!isNew" class="explore" to="/#jalur">
      Jelajahi roadmap <ArrowDown :size="16" />
    </RouterLink>
  </section>

  <section id="jalur" aria-label="Jalur karier">
    <h2 v-if="!isNew">Jalur karier</h2>
    <p v-if="filter" role="status">
      {{ results.length ? results.length + ' jalur ditemukan' : 'Tidak ada jalur yang cocok' }}.
      <RouterLink :to="{ path: '/program', query: { q: filter } }">
        Cari “{{ filter }}” di program belajar
      </RouterLink>
    </p>
    <div class="careers">
      <RouterLink v-for="path in results" :key="path.id" :to="'/jalur/' + path.slug">
        <component :is="icons[path.slug] || Route" :size="20" />
        <div>
          <h3>{{ path.name }}</h3>
          <small>{{ path.skills || path.description }}</small>
        </div>
        <ArrowUpRight :size="20" />
      </RouterLink>
    </div>
  </section>

  <PathwayGuide v-if="isNew" />
  <section v-else class="programs">
    <div class="heading">
      <h2>Program belajar</h2>
      <RouterLink to="/program">Lihat semua <ArrowRight :size="16" /></RouterLink>
    </div>
    <div class="grid g3">
      <RouterLink
        v-for="program in featured"
        :key="program.id"
        class="card"
        :to="'/program/' + program.id"
      >
        <small>{{ program.category }}</small>
        <h3>{{ program.title }}</h3>
        {{ program.provider_name }}
        <div class="details">
          {{ program.mode }}
          <span>Lihat detail <ArrowRight :size="16" /></span>
        </div>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
section {
  width: min(90%, var(--content-width));
  margin: auto;
}

.hero {
  position: relative;
  min-height: calc(100svh - var(--header-height));
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: 1fr auto;
  align-items: center;
  text-align: center;
  padding: 3rem 0;
  gap: 3rem;
  border-bottom: 1px solid var(--line);
}

.trail {
  display: none;
}

@media (min-width: 1100px) {
  .trail {
    display: block;
    position: absolute;
    width: min(18%, (100% - 720px) / 2);
    top: 46%;
    translate: 0 -50%;
    pointer-events: none;
    fill: none;
    stroke: color-mix(in srgb, var(--primary) 26%, transparent);
    stroke-width: 1.5;
  }
  .right {
    right: 0;
    rotate: 180deg;
  }
  .trail circle {
    fill: var(--surface);
    stroke: color-mix(in srgb, var(--primary) 55%, var(--surface));
  }
  .trail circle:nth-of-type(2) {
    fill: var(--avatar);
    stroke-width: 3;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .trail path {
    stroke-dasharray: 1;
    animation: trace 1.1s ease-out both;
  }
  .hero h1 span,
  .hero p,
  .hero form,
  .shortcuts {
    animation: rise 420ms ease-out both;
  }
  .hero p { animation-delay: 60ms; }
  .hero form { animation-delay: 110ms; }
  .shortcuts { animation-delay: 160ms; }
  .explore svg {
    transition: translate 180ms ease-out;
  }
  .explore:hover svg {
    translate: 0 4px;
  }
}

@keyframes trace {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}

h1 {
  font-size: clamp(2.125rem, 10.8vw, 5rem);
  line-height: 1.1;
  letter-spacing: -0.035em;
}

h1 span {
  display: block;
  color: var(--primary);
}

.hero p {
  max-width: 21em;
  margin: 2rem auto;
  font-size: clamp(0.9375rem, 2vw, 1.25rem);
  line-height: 1.5;
  color: var(--muted);
  text-wrap: balance;
}

.welcome {
  padding-top: 3.75rem;
  font-size: 1.125rem;
  color: var(--muted);
  overflow-wrap: anywhere;
}

.greeting {
  color: var(--primary);
  font-weight: 600;
  margin-bottom: 1rem;
}

.welcome h1 {
  font-size: clamp(2rem, 4vw, 3rem);
  color: var(--ink);
  margin-bottom: 1rem;
}

.welcome form {
  max-width: 640px;
  margin: 2.5rem 0 0;
}

.welcome + #jalur {
  padding-bottom: 2.5rem;
}

.welcome + #jalur .careers {
  margin-top: 0;
}

[role='status'] {
  overflow-wrap: anywhere;
}

[role='status'] a {
  color: var(--primary);
  text-decoration: underline;
}

form {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  max-width: 666px;
  margin: auto;
  padding: 7px 7px 7px 1rem;
  border: 1px solid var(--field-border);
  border-radius: var(--radius);
  color: var(--muted);
}

form:focus-within {
  outline: 2px solid var(--primary);
}

input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 1rem;
  color: var(--ink);
  background: transparent;
  border: none;
  outline: none;
}

input::placeholder {
  color: var(--muted);
}

.btn {
  width: 78px;
  height: 44px;
  font-size: 0.875rem;
}

.shortcuts {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
  margin-top: 1.75rem;
  font-weight: 600;
  color: var(--primary);
}

.shortcuts a:hover,
.explore:hover,
.heading a:hover,
.careers a:hover h3 {
  text-decoration: underline;
}

.explore,
.heading a,
.details span {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}

.explore {
  justify-self: center;
  color: var(--muted);
}

#jalur {
  padding: 4rem 0;
}

h2 {
  font-size: 1.875rem;
  letter-spacing: -0.035em;
  margin: 0;
}

.careers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  column-gap: 1.625rem;
  margin-top: 2rem;
}

.careers a {
  display: flex;
  gap: 0.9rem;
  padding: 1.375rem 0;
  border-top: 1px solid var(--line);
  color: var(--primary);
}

.careers div {
  flex: 1;
}

h3 {
  color: var(--ink);
  font-weight: 600;
  margin-bottom: 0.25rem;
}

small {
  font-size: 0.8125rem;
  color: var(--muted);
}

.heading,
.details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.heading {
  margin-bottom: 1.5rem;
}

.heading a,
.details span {
  font-weight: 600;
  color: var(--primary);
  font-size: 0.875rem;
}

.card {
  display: flex;
  flex-direction: column;
  padding: 1.25rem;
  color: var(--muted);
  font-size: 0.875rem;
}

.card small {
  text-transform: uppercase;
  font-size: 0.6875rem;
  font-weight: 600;
}

.card h3 {
  margin-top: 1rem;
  font-size: 1.1875rem;
}

.details {
  margin-top: auto;
  padding-top: 1rem;
  font-size: 0.8125rem;
}

@media (max-width: 600px) {
  .welcome h1 {
    margin: 2rem 0 1.25rem;
  }

  .welcome p:not(.greeting) {
    font-size: 0.9375rem;
  }

  .hero {
    grid-template-rows: 1fr auto 2fr auto;
    gap: 1rem;
  }

  .hero > div {
    grid-row: 2;
  }

  .explore {
    grid-row: 4;
  }

  .shortcuts {
    gap: 1rem;
    font-size: 0.8125rem;
  }

  .shortcuts span,
  .shortcuts a:last-child {
    display: none;
  }

  .heading h2 {
    font-size: 1.4375rem;
  }

  input {
    font-size: 0.875rem;
  }
}

@media (max-width: 360px) {
  form {
    gap: 0.375rem;
    padding-left: 0.625rem;
  }

  .btn {
    width: 62px;
    padding: 0;
  }
}
</style>
