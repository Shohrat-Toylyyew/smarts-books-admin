<script setup lang="ts">
import type { FileItem } from '~/types/FIle'
import Modal from '~/components/modal/Modal.vue'

defineProps<{
  isOpen: boolean
  file: FileItem | null
  baseFileUrl: string
  bookName?: string
  loading?: boolean
}>()

const { formatEnumValue } = useEnums()

const emit = defineEmits<{
  (e: 'close' | 'edit'): void
}>()
</script>

<template>
  <Modal
    :is-open="isOpen"
    title="File Details"
    edit-text="Edit File"
    variant="view"
    :loading="loading"
    @close="emit('close')"
    @edit="emit('edit')"
  >
    <div v-if="file" class="space-y-6">
      <!-- File Info Card -->
      <div class="flex items-center gap-4 bg-gray-50 p-4 border border-gray-200 rounded-lg">
        <div
          class="flex justify-center items-center bg-blue-50 shadow-sm border border-blue-100 rounded-md w-12 h-12 shrink-0"
        >
          <span class="font-medium text-blue-600 text-xs uppercase">{{ file.format }}</span>
        </div>
        <div>
          <h4 class="font-bold text-gray-900 text-lg">
            {{ file.fileUrl.split('/').pop() || file.fileUrl }}
          </h4>
          <p class="text-gray-500 text-sm">
            Status: {{ formatEnumValue('status', file.status) }} | Format: {{ file.format }} |
            Language: {{ file.language }}
          </p>
        </div>
      </div>

      <!-- File Details -->
      <div class="gap-4 grid grid-cols-1 md:grid-cols-2">
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">File URL</span>
          <a
            :href="`${baseFileUrl}/${file.fileUrl}`"
            target="_blank"
            class="block font-medium text-blue-600 text-sm truncate"
          >
            {{ file.fileUrl }}
          </a>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Size (Bytes)</span>
          <span class="font-medium text-gray-800">{{ file.fileSizeByte }}</span>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Format</span>
          <span class="font-medium text-gray-800">{{ file.format }}</span>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Language</span>
          <span class="font-medium text-gray-800">{{ file.language }}</span>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Download Count</span>
          <span class="font-medium text-gray-800">{{ file.downloadCount }}</span>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Book</span>
          <span class="font-medium text-gray-800">{{ bookName || '-' }}</span>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Status</span>
          <span class="font-medium text-gray-800 capitalize">
            {{ (formatEnumValue('status', file.status) as string).toLowerCase() }}
          </span>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Uploader ID</span>
          <span class="font-medium text-gray-800">{{ file.uploaderId || '-' }}</span>
        </div>
      </div>

      <!-- Timestamps -->
      <div class="space-y-3">
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block mb-1 font-medium text-gray-400 text-xs uppercase">Created At</span>
          <p class="text-gray-700 text-sm">{{ file.createdAt }}</p>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block mb-1 font-medium text-gray-400 text-xs uppercase">Updated At</span>
          <p class="text-gray-700 text-sm">{{ file.updatedAt }}</p>
        </div>
      </div>
    </div>
  </Modal>
</template>

<style scoped></style>
