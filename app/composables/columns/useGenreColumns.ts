export const useGenreColumns = () => {
    const genreColumns = ref<Column[]>([
        { key: 'nameEn', label: 'Name' },
        { key: 'nameRu', label: 'Name Ru' },
        { key: 'nameTk', label: 'Name Tk' }
    ])

    return { genreColumns }
}
