import type { Ref } from 'vue'

interface TabItem {
  label: string
  value: string | boolean
}

interface HeaderState {
  searchQuery: Ref<string>
  searchPlaceholder: Ref<string>
  showSearch: Ref<boolean>
  createButtonText: Ref<string>
  showCreateButton: Ref<boolean>
  createButtonAction: Ref<() => void>
  tabs: Ref<TabItem[]>
  activeTab: Ref<string | boolean | null>
  onTabChange: Ref<(val: string | boolean) => void>
}

export const useHeaderState = (): HeaderState => {
  const searchQuery = useState<string>('header-search', () => '')
  const searchPlaceholder = useState<string>('header-search-placeholder', () => 'Search...')
  const showSearch = useState<boolean>('header-show-search', () => true)

  const createButtonText = useState<string>('header-create-btn-text', () => 'Add New')
  const showCreateButton = useState<boolean>('header-show-create-btn', () => true)
  const createButtonAction = useState<() => void>('header-create-action', () => () => {})

  // --- Tabs state ---
  const tabs = useState<TabItem[]>('header-tabs', () => [])
  const activeTab = useState<string | boolean | null>('header-active-tab', () => null)
  const onTabChange = useState<(val: string | boolean) => void>(
    'header-on-tab-change',
    () => () => {}
  )

  return {
    searchQuery,
    searchPlaceholder,
    showSearch,
    createButtonText,
    showCreateButton,
    createButtonAction,
    tabs,
    activeTab,
    onTabChange
  }
}
