<script setup lang="ts">
import type { FileItem } from '~/types/FIle'
import type { FileStatus } from '~/types/enums/FileStatus'
import DropdownField from '~/UI/DropdownField.vue'
import Modal from '~/components/modal/Modal.vue'
import { formatFileSize } from '~/composables/helpers/format-file-size'

const props = defineProps<{
  isOpen: boolean
  file: FileItem | null
  baseFileUrl: string
  bookName?: string
  uploaderName?: string
  loading?: boolean
  updatingStatus?: boolean
}>()

const { formatEnumValue, fileStatusOptions } = useEnums()
const { formatDateTime } = useFormatDateTime()

const emit = defineEmits<{
  (e: 'close' | 'edit'): void
  (e: 'status-change', status: FileStatus): void
}>()

const selectedStatus = ref<FileStatus | ''>('')

watch(
  () => props.file,
  (newFile) => {
    selectedStatus.value = newFile?.status ?? ''
  },
  { immediate: true }
)

const handleStatusChange = (val: string | number | (string | number)[]) => {
  if (typeof val !== 'string' || !val) return
  const nextStatus = val as FileStatus
  selectedStatus.value = nextStatus
  emit('status-change', nextStatus)
}
</script>

<template>
  <Modal
    :is-open="isOpen"
    title="File Details"
    edit-text="Edit File"
    variant="view"
    :loading="loading || updatingStatus"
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
            Status: {{ formatEnumValue('status', selectedStatus || file.status) }} | Format:
            {{ file.format }} | Language: {{ file.language }}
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
          <span class="block font-medium text-gray-400 text-xs uppercase">Size (Mb)</span>
          <span class="font-medium text-gray-800">{{ formatFileSize(file.fileSizeByte) }}</span>
        </div>

        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Download Count</span>
          <span class="font-medium text-gray-800">{{ file.downloadCount }}</span>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Book</span>
          <span class="font-medium text-gray-800">{{ bookName || '-' }}</span>
        </div>

        <!-- Status selector using DropdownField -->
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <DropdownField
            id="view-file-status"
            name="viewFileStatus"
            label="Status"
            placeholder="Select status"
            :searchable="false"
            :disabled="updatingStatus"
            :model-value="selectedStatus"
            :options="fileStatusOptions"
            @update:model-value="handleStatusChange"
          />
        </div>

        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block font-medium text-gray-400 text-xs uppercase">Uploader</span>
          <span class="font-medium text-gray-800">{{ uploaderName || '-' }}</span>
        </div>
      </div>

      <!-- Timestamps -->
      <div class="space-y-3">
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block mb-1 font-medium text-gray-400 text-xs uppercase">Created At</span>
          <p class="text-gray-700 text-sm">{{ formatDateTime(file.createdAt) }}</p>
        </div>
        <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
          <span class="block mb-1 font-medium text-gray-400 text-xs uppercase">Updated At</span>
          <p class="text-gray-700 text-sm">{{ formatDateTime(file.updatedAt) }}</p>
        </div>
      </div>
    </div>
  </Modal>
</template>
