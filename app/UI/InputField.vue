<script lang="ts" setup>
const {
    type = 'text',
    placeholder = '',
    label = '',
    width
} = defineProps<{
    type?: 'text' | 'password' | 'email' | 'number' | 'tel'
    placeholder?: string
    label?: string
    width?: number
}>()

const styles = computed(() => {
    if (width) {
        return { width: `${width}px` }
    }
})
</script>

<template>
    <div :style="styles" class="flex flex-col gap-1 w-full">
        <label class="text-[12px] text-gray-500">{{ label }}</label>
        <input
            :type="type"
            :placeholder="placeholder"
            class="bg-white/50 px-2 py-1 border border-gray-300 rounded-md outline-blue-500"
        />
    </div>
</template>

<style scoped></style>
