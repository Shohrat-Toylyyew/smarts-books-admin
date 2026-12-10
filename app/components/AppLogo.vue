<script lang="ts" setup>
const { size = 60 } = defineProps<{
  size?: number
}>()

const styles = computed(() => {
  if (size) {
    return { width: `${size}px`, height: `${size}px` }
  }
  return undefined
})
</script>

<template>
  <NuxtLinkLocale class="rounded-[10px] overflow-hidden" :style="styles" to="/">
    <NuxtImg src="/logo.webp" class="w-full h-full" />
  </NuxtLinkLocale>
</template>

<style scoped></style>
