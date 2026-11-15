<script lang="ts" setup>
import { useField } from 'vee-validate'

const props = defineProps<{
    label?: string
    width?: number
    name: string
    id?: string
}>()

const { value, errorMessage, handleBlur } = useField<boolean>(props.name)

const styles = computed(() => {
    if (props.width) {
        return { width: `${props.width}px` }
    }
})
</script>

<template>
    <div :style="styles" class="flex flex-col gap-1 w-full">
        <div class="flex items-center space-x-2">
            <input
                :id="id"
                v-model="value"
                type="checkbox"
                class="border-gray-300 rounded outline-blue-700 focus:ring-blue-500 w-4 h-4 text-blue-700"
                :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
                @blur="handleBlur"
            />
            <label
                v-if="label"
                :for="id"
                class="text-gray-700 text-sm cursor-pointer select-none"
                >{{ label }}</label
            >
        </div>
        <span v-if="errorMessage" class="text-[11px] text-red-500">{{ errorMessage }}</span>
    </div>
</template>

<style scoped></style>
