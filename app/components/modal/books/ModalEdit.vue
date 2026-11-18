<script setup lang="ts" generic="T extends Record<string, any>">
import InputField from '~/UI/InputField.vue'
import TextArea from '~/UI/TextArea.vue'
import ImageUpload from '~/UI/ImageUpload.vue'
import DropdownField from '~/UI/DropdownField.vue'
import Icon from '~/UI/icon/Icon.vue'
import Modal from '~/components/modal/Modal.vue'
import type { AuthorListItem } from '~/types/Author'
import type { SerieItem } from '~/types/Serie'
import type { GenreItem } from '~/types/Genre'
import type { BookPayload } from '~/types/Book'

const props = defineProps<{
    isOpen: boolean
    isEditing: boolean
    isSubmitting: boolean
    fields: T[]
    initialValues: BookPayload
    authors: AuthorListItem[]
    series: SerieItem[]
    genres: GenreItem[]
}>()

const emit = defineEmits<{
    (e: 'close' | 'save'): void
    (e: 'push', value: BookPayload): void
    (e: 'remove', index: number): void
}>()

const authorOptions = computed(() =>
    props.authors.map((a) => ({
        label: a.nameEn,
        value: a.id
    }))
)

const serieOptions = computed(() =>
    props.series.map((s) => ({
        label: s.nameEn,
        value: s.id
    }))
)

const genreOptions = computed(() =>
    props.genres.map((g) => ({
        label: g.nameEn,
        value: g.id
    }))
)
</script>

<template>
    <Modal
        :is-open="isOpen"
        :title="isEditing ? 'Edit Book' : 'Create Multiple Books'"
        :loading="isSubmitting"
        @save="emit('save')"
        @close="emit('close')"
    >
        <form class="space-y-6" @submit.prevent="emit('save')">
            <div class="space-y-4 pr-1 max-h-[60vh] overflow-y-auto">
                <div
                    v-for="(field, index) in fields"
                    :key="field.key"
                    class="relative bg-gray-50 p-4 border border-gray-200 rounded-lg transition-all"
                >
                    <div class="flex justify-between items-center mb-3">
                        <span class="font-medium text-gray-700 text-xs uppercase tracking-wider">
                            Book #{{ index + 1 }}
                        </span>
                        <button
                            v-if="!isEditing && fields.length > 1"
                            type="button"
                            class="flex items-center gap-1 font-semibold text-red-500 hover:text-red-700 text-xs transition-colors cursor-pointer"
                            @click="emit('remove', index)"
                        >
                            <Icon name="delete" />
                            Remove
                        </button>
                    </div>

                    <div class="space-y-3">
                        <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
                            <InputField
                                :id="`books[${index}].nameEn`"
                                :name="`books[${index}].nameEn`"
                                placeholder="Name (EN)"
                                label="Name (EN)"
                            />
                            <InputField
                                :id="`books[${index}].nameRu`"
                                :name="`books[${index}].nameRu`"
                                placeholder="Name (RU)"
                                label="Name (RU)"
                            />
                        </div>
                        <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
                            <InputField
                                :id="`books[${index}].nameTr`"
                                :name="`books[${index}].nameTr`"
                                placeholder="Name (TR)"
                                label="Name (TR)"
                            />
                            <InputField
                                :id="`books[${index}].nameTk`"
                                :name="`books[${index}].nameTk`"
                                placeholder="Name (TK)"
                                label="Name (TK)"
                            />
                        </div>

                        <ImageUpload
                            :id="`books[${index}].coverImage`"
                            :name="`books[${index}].coverImage`"
                            label="Cover Image"
                            category="cover"
                        />

                        <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
                            <InputField
                                :id="`books[${index}].publishYear`"
                                :name="`books[${index}].publishYear`"
                                type="number"
                                placeholder="Publish Year"
                                label="Publish Year"
                            />
                            <DropdownField
                                :id="`books[${index}].authorId`"
                                :name="`books[${index}].authorId`"
                                label="Author"
                                placeholder="Select author"
                                :options="authorOptions"
                            />
                        </div>

                        <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
                            <DropdownField
                                :id="`books[${index}].serieId`"
                                :name="`books[${index}].serieId`"
                                label="Series"
                                placeholder="Select series"
                                :options="serieOptions"
                            />
                            <DropdownField
                                :id="`books[${index}].genreIds`"
                                :name="`books[${index}].genreIds`"
                                label="Genres"
                                placeholder="Select genres"
                                :options="genreOptions"
                                multiple
                            />
                        </div>

                        <TextArea
                            :id="`books[${index}].aboutBookEn`"
                            :name="`books[${index}].aboutBookEn`"
                            placeholder="About (EN)"
                            label="About (EN)"
                        />
                        <TextArea
                            :id="`books[${index}].aboutBookRu`"
                            :name="`books[${index}].aboutBookRu`"
                            placeholder="About (RU)"
                            label="About (RU)"
                        />
                        <TextArea
                            :id="`books[${index}].aboutBookTr`"
                            :name="`books[${index}].aboutBookTr`"
                            placeholder="About (TR)"
                            label="About (TR)"
                        />
                        <TextArea
                            :id="`books[${index}].aboutBookTk`"
                            :name="`books[${index}].aboutBookTk`"
                            placeholder="About (TK)"
                            label="About (TK)"
                        />
                    </div>
                </div>
            </div>

            <!-- Add Row Button -->
            <div v-if="!isEditing" class="pt-2">
                <button
                    type="button"
                    class="flex justify-center items-center gap-2 bg-blue-50/50 py-2.5 border-2 border-blue-300 hover:border-blue-500 border-dashed rounded-lg w-full font-medium text-blue-600 hover:text-blue-700 text-sm transition-colors cursor-pointer"
                    @click="emit('push', initialValues)"
                >
                    <Icon name="plus" />
                    Add Another Book
                </button>
            </div>
        </form>
    </Modal>
</template>
