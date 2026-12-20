<script setup>
import { progress } from '../services/session'
import WelcomeView from './WelcomeView.vue'
import ActiveHome from './ActiveHome.vue'
</script>

<template>
  <ActiveHome v-if="progress.length" />
  <WelcomeView v-else />
</template>
