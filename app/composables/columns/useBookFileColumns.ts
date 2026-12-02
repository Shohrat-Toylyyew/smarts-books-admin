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
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'updatedAt', label: 'Updated At' }
  ])

  return {
    bookFileColumns,
    formatEnumValue,
    isEnumColumn
  }
}
