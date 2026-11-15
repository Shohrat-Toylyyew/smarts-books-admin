<script setup lang="ts">
import Modal from '~/components/modal/Modal.vue'

defineProps<{
    isOpen: boolean
    genre: GenreItem | null
    loading?: boolean
}>()

const emit = defineEmits<{
    (e: 'close'): void
    (e: 'edit'): void
}>()
</script>

<template>
    <Modal
        :is-open="isOpen"
        title="Genre Details"
        edit-text="Edit Genre"
        variant="view"
        :loading="loading"
        @close="emit('close')"
        @edit="emit('edit')"
    >
        <div v-if="genre" class="space-y-6">
            <!-- Names in Multiple Languages -->
            <div class="gap-4 grid grid-cols-1 md:grid-cols-2">
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (EN)</span>
                    <span class="font-medium text-gray-800">{{ genre.nameEn || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (RU)</span>
                    <span class="font-medium text-gray-800">{{ genre.nameRu || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (TR)</span>
                    <span class="font-medium text-gray-800">{{ genre.nameTr || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (TK)</span>
                    <span class="font-medium text-gray-800">{{ genre.nameTk || '-' }}</span>
                </div>
            </div>
        </div>
    </Modal>
</template>

<style scoped></style>
