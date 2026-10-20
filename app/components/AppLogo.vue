<script lang="ts" setup>
const { path, size = 60 } = defineProps<{
    path?: string
    size?: number
}>()

const styles = computed(() => {
    if (size) {
        return { width: `${size}px`, height: `${size}px` }
    }
})
</script>

<template>
    <NuxtLinkLocale class="rounded-[10px] overflow-hidden" :style="styles" :to="path">
        <NuxtImg src="/logo.webp" class="w-full h-full" />
    </NuxtLinkLocale>
</template>

<style scoped></style>
