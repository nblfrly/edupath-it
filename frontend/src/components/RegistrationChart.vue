<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ days: { type: Array, required: true } })
const period = ref(7)
const visible = computed(() => props.days.slice(-period.value))
const peak = computed(() => Math.max(1, ...visible.value.map(day => day.count)))
const total = computed(() => visible.value.reduce((sum, day) => sum + day.count, 0))

function label(date) {
  return new Date(date + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <section>
    <div class="title">
      <h2>Pendaftaran baru</h2>
      <select v-model.number="period" aria-label="Periode pendaftaran">
        <option :value="7">7 hari</option>
        <option :value="30">30 hari</option>
      </select>
    </div>
    <p aria-live="polite"><strong>{{ total }}</strong> pengguna baru</p>
    <div class="chart">
      <div v-for="day in visible" :key="day.date" class="column" tabindex="0"
        :aria-label="label(day.date) + ': ' + day.count + ' pengguna'">
        <span>{{ label(day.date) }} · {{ day.count }}</span>
        <i :style="{ height: day.count / peak * 100 + '%' }">
          <b v-if="period === 7 && day.count">{{ day.count }}</b>
        </i>
      </div>
    </div>
    <div class="axis">
      <template v-for="(day, i) in visible" :key="day.date">
        <span v-if="period === 7 || i % 6 === 0 || i === 29">{{ label(day.date) }}</span>
      </template>
    </div>
  </section>
</template>

<style scoped>
.title, .axis {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.page .title select {
  width: auto;
  padding: 6px 8px;
  font-size: 0.82rem;
  border-color: var(--line);
}
p { margin: 12px 0 28px; }
strong { color: var(--ink); font-size: 1.6rem; }
.chart {
  display: flex;
  height: 165px;
  border-bottom: 1px solid var(--line);
  background: repeating-linear-gradient(var(--line) 0 1px, transparent 1px 25%);
}
.column {
  position: relative;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: end;
}
.column i {
  position: relative;
  width: min(70%, 34px);
  background: var(--primary);
  border-radius: 4px 4px 0 0;
  transform-origin: bottom;
  animation: grow 350ms ease-out;
}
@keyframes grow {
  from { scale: 1 0; }
}
.column b {
  position: absolute;
  bottom: calc(100% + 3px);
  left: 50%;
  translate: -50%;
  font: 600 0.75rem 'Inter Variable', sans-serif;
}
.column:is(:hover, :focus) b { visibility: hidden; }
.column span {
  z-index: 1;
  position: absolute;
  bottom: 100%;
  padding: 3px 7px;
  white-space: nowrap;
  font-size: 0.76rem;
  color: var(--surface);
  background: var(--ink);
  border-radius: 5px;
  visibility: hidden;
}
.column:nth-child(-n+4) span { left: 0; }
.column:nth-last-child(-n+4) span { right: 0; left: auto; }
.column:is(:hover, :focus) span { visibility: visible; }
.column:is(:hover, :focus) { background: var(--avatar); }
.axis {
  margin-top: 9px;
  color: var(--muted);
  font-size: 0.7rem;
}
.axis span { flex: 1; text-align: center; }
</style>
