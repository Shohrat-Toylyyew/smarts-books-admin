// app/composables/columns/useSerieColumns.ts
import type { Column } from '~/types/Column'

export const useSerieColumns = () => {
    const serieColumns = ref<Column[]>([
        { key: 'name', label: 'Name' },
        { key: 'startYear', label: 'Start Year' },
        { key: 'endYear', label: 'End Year' },
        { key: 'authorId', label: 'Author' }
    ])

    return { serieColumns }
}
