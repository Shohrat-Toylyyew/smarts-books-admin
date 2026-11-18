<script setup lang="ts" generic="T extends Record<string, any>">
import Modal from '~/components/modal/Modal.vue'
import type { SerieItem } from '~/types/Serie'
import type { Author } from '~/types/Author'

defineProps<{
    isOpen: boolean
    serie: SerieItem | null
    author: Author | null
    baseFileUrl: string
    loading?: boolean
}>()

const emit = defineEmits<{
    (e: 'close' | 'edit'): void
}>()

// Initialize our localization composable
const { getLocalized } = useLocalizedField()
</script>

<template>
    <Modal
        :is-open="isOpen"
        title="Series Details"
        edit-text="Edit Series"
        variant="view"
        :loading="loading"
        @close="emit('close')"
        @edit="emit('edit')"
    >
        <div v-if="serie" class="space-y-6">
            <!-- Author Card Integration -->
            <div
                v-if="author"
                class="flex items-center gap-4 bg-gray-50 p-4 border border-gray-200 rounded-lg"
            >
                <NuxtImg
                    v-if="author.authorImage"
                    :src="`${baseFileUrl}/${author.authorImage}`"
                    alt="Author Image"
                    class="border border-gray-200 rounded-full w-16 h-16 object-cover"
                />
                <div
                    v-else
                    class="flex justify-center items-center bg-gray-200 rounded-full w-16 h-16 text-gray-400 text-xs"
                >
                    No Image
                </div>
                <div>
                    <span class="font-medium text-gray-400 text-xs uppercase">Author</span>
                    <!-- Uses current locale for author name, falls back to English -->
                    <h4 class="font-bold text-gray-900 text-md">
                        {{ getLocalized(author, 'name') }}
                    </h4>
                </div>
            </div>

            <!-- Basic Info -->
            <div class="bg-gray-50 p-4 border border-gray-200 rounded-lg">
                <!-- Uses current locale for series name -->
                <h4 class="font-bold text-gray-900 text-lg">{{ getLocalized(serie, 'name') }}</h4>
                <p class="text-gray-500 text-sm">{{ serie.startYear }} - {{ serie.endYear }}</p>
            </div>

            <!-- Names in Multiple Languages -->
            <div class="gap-4 grid grid-cols-1 md:grid-cols-2">
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (EN)</span>
                    <span class="font-medium text-gray-800">{{ serie.nameEn || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (RU)</span>
                    <span class="font-medium text-gray-800">{{ serie.nameRu || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (TR)</span>
                    <span class="font-medium text-gray-800">{{ serie.nameTr || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Name (TK)</span>
                    <span class="font-medium text-gray-800">{{ serie.nameTk || '-' }}</span>
                </div>
            </div>

            <!-- About / Bios -->
            <div class="space-y-3">
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (EN)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ serie.aboutSerieEn || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (RU)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ serie.aboutSerieRu || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (TR)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ serie.aboutSerieTr || '-' }}
                    </p>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block mb-1 font-medium text-gray-400 text-xs uppercase"
                        >About (TK)</span
                    >
                    <p class="text-gray-700 text-sm whitespace-pre-wrap">
                        {{ serie.aboutSerieTk || '-' }}
                    </p>
                </div>
            </div>
        </div>
    </Modal>
</template>
