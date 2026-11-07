<script lang="ts" setup>
import { useField } from 'vee-validate'
import Icon from '~/UI/icon/Icon.vue'

const props = defineProps<{
    type?: 'text' | 'password' | 'email' | 'number' | 'tel'
    placeholder?: string
    label?: string
    width?: number
    name: string
    id?: string
}>()

const { value, errorMessage, handleBlur } = useField<string>(props.name)

const showPassword = ref(false)

const togglePasswordVisibility = () => {
    showPassword.value = !showPassword.value
}

const inputType = computed(() => {
    if (props.type === 'password') {
        return showPassword.value ? 'text' : 'password'
    }
    return props.type || 'text'
})

const styles = computed(() => {
    if (props.width) {
        return { width: `${props.width}px` }
    }
})
</script>

<template>
    <div :style="styles" class="flex flex-col gap-1 w-full">
        <label :for="id" class="text-[12px] text-gray-500">{{ label }}</label>
        <div class="relative flex items-center">
            <input
                :id="id"
                v-model="value"
                @blur="handleBlur"
                :type="inputType"
                :placeholder="placeholder"
                class="bg-white/50 px-3 py-2 pr-10 border rounded-md outline-blue-700 w-full"
                :class="
                    errorMessage ? 'border-red-500' : value ? 'border-blue-500' : 'border-gray-300'
                "
            />

            <button
                v-if="type === 'password'"
                type="button"
                @click="togglePasswordVisibility"
                class="right-3 absolute flex items-center focus:outline-none text-gray-500 hover:text-gray-700"
            >
                <Icon :name="showPassword ? 'passwordHide' : 'passwordShow'" :size="18" />
            </button>
        </div>
        <span v-if="errorMessage" class="text-[11px] text-red-500">{{ errorMessage }}</span>
    </div>
</template>

<style scoped></style>
