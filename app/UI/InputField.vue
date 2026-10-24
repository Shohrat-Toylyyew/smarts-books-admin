<script lang="ts" setup>
import { useField } from 'vee-validate'

const props = defineProps<{
    type?: 'text' | 'password' | 'email' | 'number' | 'tel'
    placeholder?: string
    label?: string
    width?: number
    name: string
    id?: string
}>()

const { value, errorMessage, handleBlur } = useField<string>(props.name)

const styles = computed(() => {
    if (props.width) {
        return { width: `${props.width}px` }
    }
})
</script>

<template>
    <div :style="styles" class="flex flex-col gap-1 w-full">
        <label :for="id" class="text-[12px] text-gray-500">{{ label }}</label>
        <input
            :id="id"
            v-model="value"
            @blur="handleBlur"
            :type="type || 'text'"
            :placeholder="placeholder"
            class="bg-white/50 px-2 py-1 border rounded-md outline-blue-700"
            :class="errorMessage ? 'border-red-500' : value ? 'border-blue-500' : 'border-gray-300'"
        />
        <span v-if="errorMessage" class="text-[11px] text-red-500">{{ errorMessage }}</span>
    </div>
</template>

<style scoped></style>
