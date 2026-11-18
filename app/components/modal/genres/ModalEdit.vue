<script setup lang="ts" generic="T extends Record<string, any>">
import InputField from '~/UI/InputField.vue'
import Icon from '~/UI/icon/Icon.vue'
import Modal from '~/components/modal/Modal.vue'
import type { GenrePayload } from '~/types/Genre'

defineProps<{
    isOpen: boolean
    isEditing: boolean
    isSubmitting: boolean
    fields: T[]
    initialValues: GenrePayload
}>()

const emit = defineEmits<{
    (e: 'close' | 'save'): void
    (e: 'push', value: GenrePayload): void
    (e: 'remove', index: number): void
}>()
</script>

<template>
    <Modal
        :is-open="isOpen"
        :title="isEditing ? 'Edit Genre' : 'Create Multiple Genres'"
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
                            Genre #{{ index + 1 }}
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
                                :id="`genres[${index}].nameEn`"
                                :name="`genres[${index}].nameEn`"
                                placeholder="Name (EN)"
                                label="Name (EN)"
                            />
                            <InputField
                                :id="`genres[${index}].nameRu`"
                                :name="`genres[${index}].nameRu`"
                                placeholder="Name (RU)"
                                label="Name (RU)"
                            />
                        </div>
                        <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
                            <InputField
                                :id="`genres[${index}].nameTr`"
                                :name="`genres[${index}].nameTr`"
                                placeholder="Name (TR)"
                                label="Name (TR)"
                            />
                            <InputField
                                :id="`genres[${index}].nameTk`"
                                :name="`genres[${index}].nameTk`"
                                placeholder="Name (TK)"
                                label="Name (TK)"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add Row Button (Hidden during single edit mode) -->
            <div v-if="!isEditing" class="pt-2">
                <button
                    type="button"
                    class="flex justify-center items-center gap-2 bg-blue-50/50 py-2.5 border-2 border-blue-300 hover:border-blue-500 border-dashed rounded-lg w-full font-medium text-blue-600 hover:text-blue-700 text-sm transition-colors cursor-pointer"
                    @click="emit('push', initialValues)"
                >
                    <Icon name="plus" />
                    Add Another Genre
                </button>
            </div>
        </form>
    </Modal>
</template>

<style scoped></style>
