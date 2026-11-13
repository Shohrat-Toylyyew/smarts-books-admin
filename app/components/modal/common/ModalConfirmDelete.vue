<script setup lang="ts">
import Modal from '~/components/modal/Modal.vue'

defineProps<{
    isOpen: boolean
    loading: boolean
    authorName?: string
}>()

const emit = defineEmits<{
    (e: 'close'): void
    (e: 'save'): void
}>()
</script>

<template>
    <Modal
        :isOpen="isOpen"
        title="Are you sure you want to delete?"
        :loading="loading"
        saveText="Delete"
        cancelText="Cancel"
        @save="emit('save')"
        @close="emit('close')"
    >
        <p class="text-gray-600 text-sm">
            This action cannot be undone. This will permanently delete author
            <span class="font-semibold text-gray-900"> {{ authorName }} </span>.
        </p>
    </Modal>
</template>

<style scoped></style>
