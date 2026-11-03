<script lang="ts" setup>
const {
    title = '',
    variant = 'default',
    width,
    type = 'button',
    loading = false
} = defineProps<{
    title?: string
    variant?: 'default' | 'primary-blue'
    width?: number
    type?: 'button' | 'submit'
    loading?: boolean
}>()

const styles = computed(() => {
    if (width) {
        return { width: `${width}px` }
    }
})

const classes = computed(() => [
    'border rounded-md w-full px-4 py-2 font-medium cursor-pointer',
    {
        'bg-white hover:bg-gray-100 border-gray-300 hover:border-gray-400 outline-blue-500':
            variant === 'default'
    },
    {
        'bg-blue-500 hover:bg-blue-400 border-blue-500 hover:border-blue-400 outline-blue-800 text-white':
            variant == 'primary-blue'
    },
    { 'opacity-50 cursor-not-allowed': loading }
])
</script>

<template>
    <button :type="type" :style="styles" :disabled="loading" :class="classes">
        <span v-if="loading">Loading...</span>
        <span v-else>{{ title }}</span>
    </button>
</template>

<style scoped></style>
