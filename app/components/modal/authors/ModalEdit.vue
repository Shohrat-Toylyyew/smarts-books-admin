<script setup lang="ts" generic="T extends Record<string, any>">
import InputField from '~/UI/InputField.vue'
import TextArea from '~/UI/TextArea.vue'
import ImageUpload from '~/UI/ImageUpload.vue'
import Icon from '~/UI/icon/Icon.vue'
import Modal from '~/components/modal/Modal.vue'

defineProps<{
    isOpen: boolean
    isEditing: boolean
    isSubmitting: boolean
    fields: T[]
    initialValues: AuthorPayload
}>()

const emit = defineEmits<{
    (e: 'close' | 'save'): void
    (e: 'push', value: AuthorPayload): void
    (e: 'remove', index: number): void
}>()
</script>

<template>
    <Modal
        :is-open="isOpen"
        :title="isEditing ? 'Edit Author' : 'Create Multiple Authors'"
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
                            Author #{{ index + 1 }}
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
                                :id="`authors[${index}].nameEn`"
                                :name="`authors[${index}].nameEn`"
                                placeholder="Name (EN)"
                                label="Name (EN)"
                            />
                            <InputField
                                :id="`authors[${index}].nameRu`"
                                :name="`authors[${index}].nameRu`"
                                placeholder="Name (RU)"
                                label="Name (RU)"
                            />
                        </div>
                        <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
                            <InputField
                                :id="`authors[${index}].nameTr`"
                                :name="`authors[${index}].nameTr`"
                                placeholder="Name (TR)"
                                label="Name (TR)"
                            />
                            <InputField
                                :id="`authors[${index}].nameTk`"
                                :name="`authors[${index}].nameTk`"
                                placeholder="Name (TK)"
                                label="Name (TK)"
                            />
                        </div>

                        <ImageUpload
                            :id="`authors[${index}].authorImage`"
                            :name="`authors[${index}].authorImage`"
                            label="Author Image"
                            category="author"
                        />

                        <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
                            <InputField
                                :id="`authors[${index}].birthYear`"
                                :name="`authors[${index}].birthYear`"
                                type="number"
                                placeholder="Birth Year"
                                label="Birth Year"
                            />
                            <InputField
                                :id="`authors[${index}].deathYear`"
                                :name="`authors[${index}].deathYear`"
                                type="number"
                                placeholder="Death Year (optional)"
                                label="Death Year"
                            />
                        </div>

                        <TextArea
                            :id="`authors[${index}].aboutAuthorEn`"
                            :name="`authors[${index}].aboutAuthorEn`"
                            placeholder="About (EN)"
                            label="About (EN)"
                        />
                        <TextArea
                            :id="`authors[${index}].aboutAuthorRu`"
                            :name="`authors[${index}].aboutAuthorRu`"
                            placeholder="About (RU)"
                            label="About (RU)"
                        />

                        <TextArea
                            :id="`authors[${index}].aboutAuthorTr`"
                            :name="`authors[${index}].aboutAuthorTr`"
                            placeholder="About (TR)"
                            label="About (TR)"
                        />
                        <TextArea
                            :id="`authors[${index}].aboutAuthorTk`"
                            :name="`authors[${index}].aboutAuthorTk`"
                            placeholder="About (TK)"
                            label="About (TK)"
                        />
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
                    Add Another Author
                </button>
            </div>
        </form>
    </Modal>
</template>

<style scoped></style>
