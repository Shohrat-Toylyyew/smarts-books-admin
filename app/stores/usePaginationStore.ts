import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const usePaginationStore = defineStore('pagination', () => {
    // Current active page key
    const pageKey = ref<string>('default')

    // Maps to store state per pageKey
    // key -> currentPage number
    const pagesMap = ref<Record<string, number>>({})
    // key -> items per page limit
    const limitsMap = ref<Record<string, number>>({})
    // key -> total items count
    const totalsMap = ref<Record<string, number>>({})

    // Set the page key (usually called from onMounted in components)
    const setPageKey = (key: string) => {
        pageKey.value = key
        // Initialize defaults if they don't exist yet for this key
        if (pagesMap.value[key] === undefined) {
            pagesMap.value[key] = 1
        }
        if (limitsMap.value[key] === undefined) {
            limitsMap.value[key] = 20
        }
        if (totalsMap.value[key] === undefined) {
            totalsMap.value[key] = 0
        }
    }

    // Current page number mapped to the active pageKey
    const currentPage = computed({
        get: () => pagesMap.value[pageKey.value] ?? 1,
        set: (val: number) => {
            pagesMap.value[pageKey.value] = Math.max(1, Math.min(val, totalPages.value))
        }
    })

    // Items per page mapped to the active pageKey
    const limit = computed({
        get: () => limitsMap.value[pageKey.value] ?? 20,
        set: (val: number) => {
            limitsMap.value[pageKey.value] = val
        }
    })

    // Total items count mapped to the active pageKey
    const totalItems = computed({
        get: () => totalsMap.value[pageKey.value] ?? 0,
        set: (val: number) => {
            totalsMap.value[pageKey.value] = val
        }
    })

    // Calculate total pages for the current pageKey
    const totalPages = computed(() => {
        const currentLimit = limit.value
        if (currentLimit === 0) return 1
        return Math.ceil(totalItems.value / currentLimit)
    })

    // Go to next page
    const nextPage = () => {
        if (currentPage.value < totalPages.value) {
            currentPage.value++
        }
    }

    // Go to previous page
    const prevPage = () => {
        if (currentPage.value > 1) {
            currentPage.value--
        }
    }

    // Set current page (with bounds checking)
    const setPage = (page: number) => {
        currentPage.value = page
    }

    // Reset to first page
    const resetPage = () => {
        currentPage.value = 1
    }

    return {
        pageKey,
        setPageKey,
        currentPage,
        limit,
        totalItems,
        totalPages,
        nextPage,
        prevPage,
        setPage,
        resetPage
    }
})
