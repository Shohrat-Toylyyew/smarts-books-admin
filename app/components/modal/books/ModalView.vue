<script setup lang="ts">
import type { BookItem } from '~/types/Book'
import Modal from '~/components/modal/Modal.vue'

defineProps<{
    isOpen: boolean
    book: BookItem | null
    baseFileUrl: string
    loading?: boolean
}>()

const emit = defineEmits<{
    (e: 'close' | 'edit'): void
}>()
</script>

<template>
    <Modal
        :is-open="isOpen"
        title="Book Details"
        edit-text="Edit Book"
        variant="view"
        :loading="loading"
        @close="emit('close')"
        @edit="emit('edit')"
    >
        <div v-if="book" class="space-y-6">
            <div class="flex items-center gap-4 bg-gray-50 p-4 border border-gray-200 rounded-lg">
                <NuxtImg
                    v-if="book.coverImage"
                    :src="`${baseFileUrl}/${book.coverImage}`"
                    alt="Cover Image"
                    class="border border-gray-200 rounded-[12px] w-40 h-50 object-cover"
                />
                <div
                    v-else
                    class="flex justify-center items-center bg-gray-200 rounded-[12px] w-20 h-20 text-gray-400 text-xs"
                >
                    No Image
                </div>
                <div>
                    <h4 class="font-bold text-gray-900 text-lg">{{ book.nameEn }}</h4>
                    <p class="text-gray-500 text-sm">Publish Year: {{ book.publishYear }}</p>
                </div>
            </div>

            <div class="gap-4 grid grid-cols-1 md:grid-cols-2">
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (EN)</span>
                    <span class="font-medium text-gray-800">{{ book.nameEn || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (RU)</span>
                    <span class="font-medium text-gray-800">{{ book.nameRu || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (TR)</span>
                    <span class="font-medium text-gray-800">{{ book.nameTr || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (TK)</span>
                    <span class="font-medium text-gray-800">{{ book.nameTk || '-' }}</span>
                </div>
            </div>

            <div class="space-y-3">
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (EN)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ book.aboutBookEn || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (RU)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ book.aboutBookRu || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (TR)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ book.aboutBookTr || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (TK)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ book.aboutBookTk || '-' }}
                    </p>
                </div>
            </div>
        </div>
    </Modal>
</template>
