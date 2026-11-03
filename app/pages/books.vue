<script lang="ts" setup>
definePageMeta({
    page: 'Books'
})
useHead({
    title: 'Books - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const toggleStore = useToggleStore()

const books = ref<BookItem[]>()
const loading = ref(false)
const page = ref(1)
const limit = ref(20)
const search = ref('')
const totalCount = ref(0)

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
                    page: page.value,
                    limit: limit.value,
                    ...(search.value ? { search: search.value } : {})
                }
            }
        )

        books.value = response.data.books
    } finally {
        loading.value = false
    }
}

watch([page, limit], () => {
    fetchBooks()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    page.value = 1

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(() => {
        fetchBooks()
    }, 400)
})

fetchBooks()
</script>

<template>
    <DataTable
        :data="books"
        :columns="bookColumns"
        :loading="loading"
        emptyMessage="No books found"
    />

    <Modal
        :isOpen="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
        title="Admins"
        @close="toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)"
    ></Modal>
</template>
