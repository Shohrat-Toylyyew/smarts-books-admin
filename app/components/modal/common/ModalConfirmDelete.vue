<script setup lang="ts">
import Modal from '~/components/modal/Modal.vue'
import type { Page } from '~/types/enums/Page'

defineProps<{
    isOpen: boolean
    loading: boolean
    name?: string
    page: Page
}>()

const emit = defineEmits<{
    (e: 'close'): void
    (e: 'save'): void
}>()
</script>

<template>
    <Modal
        :is-open="isOpen"
        title="Are you sure you want to delete?"
        :loading="loading"
        save-text="Delete"
        cancel-text="Cancel"
        @save="emit('save')"
        @close="emit('close')"
    >
        <p class="text-gray-600 text-sm">
            This action cannot be undone. This will permanently delete {{ page }}
            <span class="font-semibold text-gray-900"> {{ name }} </span>.
        </p>
    </Modal>
</template>

<style scoped></style>
