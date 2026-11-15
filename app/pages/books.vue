<script lang="ts" setup>
import { Page } from '~/types/enums/Page'

definePageMeta({
    page: 'Books'
})
useHead({
    title: 'Books - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const toggleStore = useToggleStore()
const paginationStore = usePaginationStore()

const { totalItems, limit, currentPage } = storeToRefs(paginationStore)

onMounted(() => {
    paginationStore.setPageKey(Page.BOOK)
})

const books = ref<BookItem[]>()
const loading = ref(false)
const search = ref('')

const bookColumns = ref<Column[]>([
    { key: 'nameEn', label: 'Name' },
    { key: 'coverImage', label: 'Cover' },
    { key: 'aboutBookEn', label: 'About' },
    { key: 'publishYear', label: 'Publish Year' },
    { key: 'serieId', label: 'Serie' },
    { key: 'authorId', label: 'Author' },
    { key: 'genreId', label: 'Genre' },
    { key: 'updatedAt', label: 'Updated' }
])

const fetchBooks = async () => {
    loading.value = true

    try {
        const response = await $fetch<Promise<BooksResponse>>(
            `${baseUrl}/admin/books/get-all-books`,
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

        books.value = response.data.books
        totalItems.value = response.data.totalCount
    } finally {
        loading.value = false
    }
}

watch([currentPage, limit], () => {
    fetchBooks()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(() => {
        fetchBooks()
    }, 400)
})

fetchBooks()
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        <DataTable
            :data="books"
            :columns="bookColumns"
            :loading="loading"
            empty-message="No books found"
        />

        <Modal
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            title="Admins"
            @close="toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)"
        ></Modal>
    </div>
</template>
