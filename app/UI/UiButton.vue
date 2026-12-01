<script lang="ts" setup>
const {
    title = '',
    variant = 'default',
    width,
    type = 'button',
    loading = false
} = defineProps<{
    title?: string
    variant?: 'default' | 'primary-blue' | 'tinted'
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
    // Base layout & iOS typography/transition physics
    'relative inline-flex items-center cursor-pointer justify-center px-5 py-2.5 font-semibold text-sm rounded-xl transition-all duration-200 select-none active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',

    // Variant: Default (Clean white card style with subtle shadow)
    {
        'bg-white text-gray-900 border border-gray-200/80 shadow-xs hover:bg-gray-50 focus-visible:ring-gray-400':
            variant === 'default'
    },

    // Variant: Primary Blue (iOS System Blue style)
    {
        'bg-blue-600 text-white shadow-sm shadow-blue-500/25 hover:bg-blue-500 focus-visible:ring-blue-500':
            variant === 'primary-blue'
    },

    // Variant: Tinted (iOS translucent blue button style)
    {
        'bg-blue-50 text-blue-600 hover:bg-blue-100/80 focus-visible:ring-blue-400':
            variant === 'tinted'
    },

    // Loading state
    { 'opacity-60 cursor-not-allowed active:scale-100': loading }
])
</script>

<template>
    <button :type="type" :style="styles" :disabled="loading" :class="classes">
        <!-- Loading Spinner & Text -->
        <span v-if="loading" class="inline-flex items-center gap-2">
            <svg
                class="mr-2 -ml-1 w-4 h-4 text-current animate-spin"
                fill="none"
                viewBox="0 0 24 24"
            >
                <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                ></circle>
                <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
            </svg>
        </span>
        <span v-else>
            <slot>{{ title }}</slot>
        </span>
    </button>
</template>

<style scoped>
button {
    -webkit-tap-highlight-color: transparent;
}
</style>
