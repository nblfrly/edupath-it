<script setup>
defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 24 },
})
</script>

<template>
  <span
    class="icon"
    :class="'icon-' + name"
    :role="$attrs['aria-label'] ? 'img' : undefined"
    :aria-hidden="$attrs['aria-label'] ? undefined : true"
    :style="{ width: size + 'px', height: size + 'px', maskImage: 'url(/images/icons/' + name + '.svg)' }"
  ></span>
</template>

<style scoped>
.icon {
  display: inline-block;
  flex: none;
  vertical-align: middle;
  background-color: currentColor;
  mask: center / contain no-repeat;
}
</style>
