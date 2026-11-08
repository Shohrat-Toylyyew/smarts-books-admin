<script lang="ts" setup>
definePageMeta({
    page: 'Authors'
})
useHead({
    title: 'Authors - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const toggleStore = useToggleStore()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)

onMounted(() => {
    paginationStore.setPageKey('authors')
})

const authors = ref<AuthorItem[]>()
const loading = ref(false)
const search = ref('')

const authorColumns = ref<Column[]>([
    { key: 'nameEn', label: 'Name' },
    { key: 'authorImage', label: 'Image' },
    { key: 'aboutAuthorEn', label: 'About' },
    { key: 'birthYear', label: 'Birth Year' },
    { key: 'deathYear', label: 'Death Year' }
])

const fetchAuthors = async () => {
    loading.value = true

    try {
        const response = await $fetch<Promise<AuthorsResponse>>(
            `${baseUrl}/admin/authors/get-all-authors`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                query: {
                    page: currentPage.value,
                    limit: limit.value,
                    ...(search.value ? { search: search.value } : {})
                }
            }
        )

        authors.value = response.data.authors
        totalItems.value = response.data.totalCount
    } finally {
        loading.value = false
    }
}

watch([currentPage, limit], () => {
    fetchAuthors()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(() => {
        fetchAuthors()
    }, 400)
})

fetchAuthors()
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        <DataTable
            :data="authors"
            :columns="authorColumns"
            :loading="loading"
            emptyMessage="No authors found"
        />

        <Modal
            :isOpen="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            title="Authors"
            @close="toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)"
        ></Modal>
    </div>
</template>
