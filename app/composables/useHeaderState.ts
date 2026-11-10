export const useHeaderState = () => {
    const searchQuery = useState<string>('header-search', () => '')
    const searchPlaceholder = useState<string>('header-search-placeholder', () => 'Search...')
    const showSearch = useState<boolean>('header-show-search', () => true)

    const createButtonText = useState<string>('header-create-btn-text', () => 'Add New')
    const showCreateButton = useState<boolean>('header-show-create-btn', () => true)
    const createButtonAction = useState<() => void>('header-create-action', () => () => {})

    return {
        searchQuery,
        searchPlaceholder,
        showSearch,
        createButtonText,
        showCreateButton,
        createButtonAction
    }
}
