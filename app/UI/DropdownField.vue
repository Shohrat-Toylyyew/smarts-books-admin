<script lang="ts" setup>
import { useField } from 'vee-validate'
import Icon from '~/UI/icon/Icon.vue'

interface OptionObject {
    label: string
    value: string | number
}

const props = defineProps<{
    name: string
    label?: string
    id?: string
    placeholder?: string
    width?: number
    options: (string | OptionObject)[]
}>()

const { value, errorMessage, handleBlur: validateBlur } = useField<any>(props.name)

const isOpen = ref(false)

const handleFocus = () => {
    isOpen.value = true
}

const handleBlur = (e: FocusEvent) => {
    isOpen.value = false
    validateBlur(e)
}

const styles = computed(() => {
    if (props.width) {
        return { width: `${props.width}px` }
    }
})
</script>

<template>
    <div :style="styles" class="flex flex-col gap-1 w-full">
        <label v-if="label" :for="id" class="text-[12px] text-gray-500">{{ label }}</label>
        <div class="relative flex items-center">
            <select
                :id="id"
                v-model="value"
                class="bg-white/50 px-3 py-2 pr-10 border rounded-md outline-blue-700 w-full appearance-none cursor-pointer"
                :class="
                    errorMessage ? 'border-red-500' : value ? 'border-blue-500' : 'border-gray-300'
                "
                @focus="handleFocus"
                @blur="handleBlur"
            >
                <option v-if="placeholder" value="" disabled selected class="text-gray-400">
                    {{ placeholder }}
                </option>

                <option
                    v-for="option in options"
                    :key="typeof option === 'object' ? option.value : option"
                    :value="typeof option === 'object' ? option.value : option"
                >
                    {{ typeof option === 'object' ? option.label : option }}
                </option>
            </select>

            <div
                class="right-3 absolute flex items-center text-gray-500 transition-transform duration-200 pointer-events-none"
                :class="{ 'rotate-180': isOpen }"
            >
                <Icon name="chevronDown" :size="16" />
            </div>
        </div>
        <span v-if="errorMessage" class="text-[11px] text-red-500">{{ errorMessage }}</span>
    </div>
</template>

<style scoped></style>
