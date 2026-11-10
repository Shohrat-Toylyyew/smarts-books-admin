<script lang="ts" setup>
import InputField from '~/UI/InputField.vue'

const props = withDefaults(
    defineProps<{
        modelValue: string
        placeholder?: string
        id?: string
        name?: string
    }>(),
    {
        placeholder: 'Search...',
        id: 'search',
        name: 'search'
    }
)

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
}>()

const searchQuery = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
})

const clearSearch = () => {
    emit('update:modelValue', '')
}
</script>

<template>
    <div class="relative flex items-center w-full">
        <!-- Search Icon on the Left -->
        <span class="left-3 z-10 absolute flex items-center text-gray-400 pointer-events-none">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
            </svg>
        </span>

        <!-- Reusing InputField with custom classes for left/right icon padding -->
        <div class="w-full">
            <input
                v-model="searchQuery"
                type="text"
                :id="id"
                :name="name"
                :placeholder="placeholder"
                class="bg-gray-50 focus:bg-white py-2 pr-8 pl-9 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full text-sm transition-colors"
            />
        </div>

        <!-- Clear 'X' Button on the Right -->
        <button
            v-if="searchQuery"
            type="button"
            class="right-2.5 z-10 absolute focus:outline-none text-gray-400 hover:text-gray-600 cursor-pointer"
            @click="clearSearch"
        >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                />
            </svg>
        </button>
    </div>
</template>

<style scoped></style>
