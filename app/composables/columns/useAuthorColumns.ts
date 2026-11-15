export const useAuthorColumns = () => {
    const authorColumns = ref<Column[]>([
        { key: 'authorImage', label: 'Image' },
        { key: 'name', label: 'Name' },
        { key: 'birthYear', label: 'Birth Year' },
        { key: 'deathYear', label: 'Death Year' }
    ])

    return { authorColumns }
}
