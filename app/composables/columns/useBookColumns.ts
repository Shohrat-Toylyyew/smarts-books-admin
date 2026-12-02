import type { Column } from '~/types/Column'

export const useBookColumns = () => {
  const bookColumns = ref<Column[]>([
    { key: 'coverImage', label: 'Cover Image' },
    { key: 'name', label: 'Name' },
    { key: 'publishYear', label: 'Publish Year' },
    { key: 'serieId', label: 'Series' },
    { key: 'authorId', label: 'Author' }
  ])

  return {
    bookColumns
  }
}
