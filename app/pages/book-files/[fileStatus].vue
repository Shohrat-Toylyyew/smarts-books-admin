<script lang="ts" setup>
import { Page } from '~/types/enums/Page'

definePageMeta({
    page: 'Files',
    validate(route) {
        return fileStatusesRaw
            .map((status) => status.toLowerCase())
            .includes(route.params.fileStatus as string)
    }
})
useHead({
    title: 'Files - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const toggleStore = useToggleStore()
const { fileStatusesRaw } = useEnums()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const route = useRoute()

onMounted(() => {
    paginationStore.setPageKey(`${Page.FILE}_${route.params.fileStatus}`)
})

const files = ref<FileItem[]>()
const loading = ref(false)
const search = ref('')

const fileColumns = ref<Column[]>([
    { key: 'fileUrl', label: 'URL' },
    { key: 'fileSizeByte', label: 'Size' },
    { key: 'format', label: 'Format' },
    { key: 'language', label: 'Language' },
    { key: 'downloadCount', label: 'Download Count' },
    { key: 'bookId', label: 'Book' },
    { key: 'uploaderId', label: 'Uploader' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'updatedAt', label: 'Updated At' }
])

const fetchFiles = async () => {
    loading.value = true
    try {
        const response = await $fetch<FilesResponse>(`${baseUrl}/admin/book-files/get-all-files`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: {
                page: currentPage.value,
                limit: limit.value,
                ...(search.value ? { search: search.value } : {}),
                status: String(route.params.fileStatus).toUpperCase()
            }
        })
        files.value = response.data.bookFiles
        totalItems.value = response.data.totalCount
    } finally {
        loading.value = false
    }
}

watch([currentPage, limit], () => {
    fetchFiles()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(() => {
        fetchFiles()
    }, 400)
})

fetchFiles()
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        <DataTable
            :data="files"
            :columns="fileColumns"
            :loading="loading"
            empty-message="No files found"
        />

        <Modal
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            title="Files"
            @close="toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)"
        ></Modal>
    </div>
</template>
