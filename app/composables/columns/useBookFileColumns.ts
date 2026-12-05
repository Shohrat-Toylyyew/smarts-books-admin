import type { Column } from '~/types/Column'
import { useEnums } from '~/composables/useEnums'

export const useBookFileColumns = () => {
  const { formatEnumValue, isEnumColumn } = useEnums()

  const bookFileColumns = ref<Column[]>([
    { key: 'fileUrl', label: 'File URL' },
    { key: 'fileSizeByte', label: 'Size (Bytes)' },
    { key: 'format', label: 'Format' },
    { key: 'language', label: 'Language' },
    { key: 'downloadCount', label: 'Downloads' },
    { key: 'bookId', label: 'Book' },
    { key: 'uploaderId', label: 'Uploader' },
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Created At', date: true },
    { key: 'updatedAt', label: 'Updated At', date: true }
  ])

  return {
    bookFileColumns,
    formatEnumValue,
    isEnumColumn
  }
}
