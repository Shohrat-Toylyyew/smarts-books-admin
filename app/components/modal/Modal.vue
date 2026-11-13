<script lang="ts" setup>
import Button from '~/UI/Button.vue'

withDefaults(
    defineProps<{
        isOpen: boolean
        title: string
        loading?: boolean
        saveText?: string
        editText?: string
        closeText?: string
        variant?: 'view' | 'edit'
    }>(),
    {
        loading: false,
        editText: 'Edit',
        saveText: 'Save',
        closeText: 'Close',
        variant: 'edit'
    }
)

const emit = defineEmits<{
    (e: 'close'): void
    (e: 'save'): void
    (e: 'edit'): void
}>()
</script>

<template>
    <Teleport to="body">
        <Transition name="fade">
            <div
                v-if="isOpen"
                class="z-50 fixed inset-0 flex justify-center items-center bg-black/50 p-4"
            >
                <div
                    class="flex flex-col bg-white shadow-xl rounded-lg w-full max-w-150 max-h-[90vh] overflow-hidden"
                >
                    <!-- Top Header -->
                    <div
                        class="flex justify-between items-center px-6 py-4 border-gray-200 border-b"
                    >
                        <h3 class="font-semibold text-gray-800 text-lg">{{ title }}</h3>
                        <button
                            type="button"
                            class="focus:outline-none text-gray-400 hover:text-gray-600 cursor-pointer transitioT-colors"
                            @click="emit('close')"
                        >
                            <svg
                                class="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="2"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>

                    <!-- Middle Content (Slot) -->
                    <div class="flex-1 px-6 py-4 overflow-y-auto">
                        <slot />
                    </div>

                    <!-- Footer Action Buttons -->
                    <div
                        class="flex justify-end items-center gap-3 bg-gray-50 px-6 py-3 border-gray-200 border-t"
                    >
                        <Button
                            type="button"
                            variant="default"
                            :title="closeText"
                            :loading="loading"
                            @click="emit('close')"
                        />

                        <Button
                            v-if="variant === 'edit'"
                            type="button"
                            variant="primary-blue"
                            :title="saveText"
                            :loading="loading"
                            @click="emit('save')"
                        />

                        <Button
                            v-if="variant === 'view'"
                            type="button"
                            variant="primary-blue"
                            :title="editText"
                            :loading="loading"
                            @click="emit('edit')"
                        />
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
