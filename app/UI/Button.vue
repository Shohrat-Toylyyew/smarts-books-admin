<script lang="ts" setup>
const {
    title = '',
    variant = 'default',
    width
} = defineProps<{
    title?: string
    variant: 'default' | 'primary-blue' | 'secondary-blue'
    width?: number
}>()

const styles = computed(() => {
    if (width) {
        return { width: `${width}px` }
    }
})

const classes = computed(() => [
    'border rounded-md w-full px-2 py-1 font-medium',
    {
        'bg-white hover:bg-gray-100 border-gray-300 hover:border-gray-400 outline-blue-500':
            variant === 'default'
    },
    {
        'bg-blue-500 hover:bg-blue-400 border-blue-500 hover:border-blue-400 outline-blue-800 text-white':
            variant == 'primary-blue'
    },
    { '': variant === 'secondary-blue' }
])
</script>

<template>
    <button :style="styles" :class="classes">
        {{ title }}
    </button>
</template>

<style scoped></style>
