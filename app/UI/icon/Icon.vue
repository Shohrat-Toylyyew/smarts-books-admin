<script lang="ts" setup>
import { icons } from './icons'

const {
    name,
    size = 24,
    width,
    height
} = defineProps<{
    name: keyof typeof icons
    size?: number
    width?: number
    height?: number
}>()

const svg = computed(() => {
    const source = icons[name]
    if (!source) return ''

    return (
        source
            .replace(/<\?xml[\s\S]*?\?>/g, '')
            .replace(/<!--[\s\S]*?-->/g, '')
            // normalize hardcoded colors (e.g. downloaded SVGs) to currentColor
            .replace(/(fill|stroke)="#[\da-fA-F]{3,8}"/g, '$1="currentColor"')
            .replace(/(fill|stroke):#[\da-fA-F]{3,8}/g, '$1:currentColor')
            // drop the intrinsic size, then apply the component size (defaults to 24)
            .replace(/\s(?:width|height)="[^"]*"/g, ' ')
            .replace('<svg', `<svg width="${width ?? size}" height="${height ?? size}"`)
    )
})
</script>

<template>
    <span class="ui-icon" v-html="svg"></span>
</template>

<style scoped>
.ui-icon {
    display: inline-flex;
    line-height: 0;
}
</style>
