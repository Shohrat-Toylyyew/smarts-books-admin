<script setup lang="ts" generic="T extends Record<string, any>">
import InputField from '~/UI/InputField.vue'
import DropdownField from '~/UI/DropdownField.vue'
import DocumentUpload from '~/UI/DocumentUpload.vue'
import Icon from '~/UI/icon/Icon.vue'
import Modal from '~/components/modal/Modal.vue'
import type { FilePayload } from '~/types/FIle'
import { useEnums } from '~/composables/useEnums'

defineProps<{
  isOpen: boolean
  isEditing: boolean
  isSubmitting: boolean
  fields: T[]
  initialValues: FilePayload
  bookOptions: { label: string; value: string }[]
  uploaderOptions: { label: string; value: string }[]
}>()

const { bookFormatOptions, languageOptions, fileStatusOptions } = useEnums()

const emit = defineEmits<{
  (e: 'close' | 'save'): void
  (e: 'push', value: FilePayload): void
  (e: 'remove', index: number): void
  (e: 'upload-complete', payload: { index: number; fileSizeByte: number; format: string }): void
}>()
</script>

<template>
  <Modal
    :is-open="isOpen"
    :title="isEditing ? 'Edit File' : 'Create Multiple Files'"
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
              File #{{ index + 1 }}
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
            <InputField
              :id="`books[${index}].fileUrl`"
              :name="`books[${index}].fileUrl`"
              placeholder="File URL"
              label="File URL"
            />

            <DocumentUpload
              :id="`books[${index}].fileUrl`"
              :name="`books[${index}].fileUrl`"
              label="Document File"
              @upload-complete="emit('upload-complete', { index, ...$event })"
            />

            <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
              <DropdownField
                :id="`books[${index}].format`"
                :name="`books[${index}].format`"
                label="Format"
                placeholder="Select format"
                :options="bookFormatOptions"
              />
              <DropdownField
                :id="`books[${index}].language`"
                :name="`books[${index}].language`"
                label="Language"
                placeholder="Select language"
                :options="languageOptions"
              />
            </div>

            <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
              <DropdownField
                :id="`books[${index}].bookId`"
                :name="`books[${index}].bookId`"
                label="Book"
                placeholder="Select book"
                :options="bookOptions"
              />
              <DropdownField
                :id="`books[${index}].uploaderId`"
                :name="`books[${index}].uploaderId`"
                label="Uploader"
                placeholder="Select uploader"
                :options="uploaderOptions"
              />
            </div>

            <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
              <InputField
                :id="`books[${index}].fileSizeByte`"
                :name="`books[${index}].fileSizeByte`"
                type="number"
                placeholder="Size (Bytes)"
                label="Size (Bytes)"
              />
            </div>

            <div v-if="isEditing" class="gap-3 grid grid-cols-1 md:grid-cols-2">
              <InputField
                :id="`books[${index}].downloadCount`"
                :name="`books[${index}].downloadCount`"
                type="number"
                placeholder="Download Count"
                label="Download Count"
              />
            </div>

            <div v-if="isEditing" class="gap-3 grid grid-cols-1 md:grid-cols-2">
              <DropdownField
                :id="`books[${index}].status`"
                :name="`books[${index}].status`"
                label="Status"
                placeholder="Select status"
                :options="fileStatusOptions"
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
          Add Another File
        </button>
      </div>
    </form>
  </Modal>
</template>

<style scoped></style>
