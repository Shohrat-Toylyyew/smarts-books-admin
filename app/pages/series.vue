<script lang="ts" setup>
import { Page } from '~/types/enums/Page'
import type { SerieItem, SeriesResponse } from '~/types/Serie'

definePageMeta({
    page: 'Series'
})
useHead({
    title: 'Series - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const toggleStore = useToggleStore()
const paginationStore = usePaginationStore()

const { totalItems, limit, currentPage } = storeToRefs(paginationStore)

onMounted(() => {
    paginationStore.setPageKey(Page.SERIE)
})

const series = ref<SerieItem[]>()
const loading = ref(false)
const search = ref('')

const seriesColumns = ref<Column[]>([
    { key: 'nameEn', label: 'Name' },
    { key: 'aboutSerieEn', label: 'About' },
    { key: 'startYear', label: 'Start Year' },
    { key: 'endYear', label: 'End Year' },
    { key: 'authorId', label: 'Author' }
])

const fetchSeries = async () => {
    loading.value = true

    try {
        const response = await $fetch<SeriesResponse>(`${baseUrl}/admin/series/get-all-series`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: {
                page: currentPage.value,
                limit: limit.value,
                ...(search.value ? { search: search.value } : {})
            }
        })

        series.value = response.data.series
        totalItems.value = response.data.totalCount
    } finally {
        loading.value = false
    }
}

watch([currentPage, limit], () => {
    fetchSeries()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(() => {
        fetchSeries()
    }, 400)
})

fetchSeries()
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        <DataTable
            :data="series"
            :columns="seriesColumns"
            :loading="loading"
            empty-message="No series found"
        />

        <Modal
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            title="Series"
            @close="toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)"
        ></Modal>
    </div>
</template>

<style scoped></style>
