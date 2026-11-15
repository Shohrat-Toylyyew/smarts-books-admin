<script setup lang="ts">
import type { Author } from '~/types/Author'
import Modal from '~/components/modal/Modal.vue'

defineProps<{
    isOpen: boolean
    author: Author | null
    baseFileUrl: string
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
        title="Author Details"
        edit-text="Edit Author"
        variant="view"
        :loading="loading"
        @close="emit('close')"
        @edit="emit('edit')"
    >
        <div v-if="author" class="space-y-6">
            <!-- Image & Basic Info -->
            <div class="flex items-center gap-4 bg-gray-50 p-4 border border-gray-200 rounded-lg">
                <NuxtImg
                    v-if="author.authorImage"
                    :src="`${baseFileUrl}/${author.authorImage}`"
                    alt="Author Image"
                    class="border border-gray-200 rounded-[12px] w-50 h-50 object-cover"
                />
                <div
                    v-else
                    class="flex justify-center items-center bg-gray-200 rounded-[12px] w-20 h-20 text-gray-400 text-xs"
                >
                    No Image
                </div>
                <div>
                    <h4 class="font-bold text-gray-900 text-lg">{{ author.nameEn }}</h4>
                    <p class="text-gray-500 text-sm">
                        {{ author.birthYear }} - {{ author.deathYear ?? 'Present' }}
                    </p>
                </div>
            </div>

            <!-- Names in Multiple Languages -->
            <div class="gap-4 grid grid-cols-1 md:grid-cols-2">
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (EN)</span>
                    <span class="font-medium text-gray-800">{{ author.nameEn || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (RU)</span>
                    <span class="font-medium text-gray-800">{{ author.nameRu || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (TR)</span>
                    <span class="font-medium text-gray-800">{{ author.nameTr || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (TK)</span>
                    <span class="font-medium text-gray-800">{{ author.nameTk || '-' }}</span>
                </div>
            </div>

            <!-- About / Bios -->
            <div class="space-y-3">
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (EN)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ author.aboutAuthorEn || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (RU)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ author.aboutAuthorRu || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (TR)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ author.aboutAuthorTr || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (TK)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ author.aboutAuthorTk || '-' }}
                    </p>
                </div>
            </div>
        </div>
    </Modal>
</template>

<style scoped></style>
