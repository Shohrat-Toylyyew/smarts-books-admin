<script lang="ts" setup>
import { useField } from 'vee-validate'

const props = defineProps<{
    placeholder?: string
    label?: string
    width?: number
    name: string
    id?: string
    rows?: number
    maxlength?: number
}>()

const { value, errorMessage, handleBlur } = useField<string>(props.name)

const styles = computed(() => {
    if (props.width) {
        return { width: `${props.width}px` }
    }
})

const characterCount = computed(() => {
    return value.value ? String(value.value).length : 0
})
</script>

<template>
    <div :style="styles" class="flex flex-col gap-1 w-full">
        <div class="flex justify-between items-center">
            <label :for="id" class="text-[12px] text-gray-500">{{ label }}</label>
            <span v-if="maxlength" class="text-[10px] text-gray-400">
                {{ characterCount }}/{{ maxlength }}
            </span>
        </div>

        <div class="relative flex items-center">
            <textarea
                :id="id"
                v-model="value"
                :placeholder="placeholder"
                :rows="rows || 3"
                :maxlength="maxlength"
                class="bg-white/50 px-3 py-2 border rounded-md outline-blue-700 w-full min-h-25 text-sm resize-y"
                :class="
                    errorMessage ? 'border-red-500' : value ? 'border-blue-500' : 'border-gray-300'
                "
                @blur="handleBlur"
            />
        </div>

        <span v-if="errorMessage" class="text-[11px] text-red-500">{{ errorMessage }}</span>
    </div>
</template>

<style scoped></style>
