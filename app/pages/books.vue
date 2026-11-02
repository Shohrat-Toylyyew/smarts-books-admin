<script lang="ts" setup>
const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')

const books = ref<BookItem[]>()
const loading = ref(false)

definePageMeta({
    page: 'Books'
})
useHead({
    title: 'Books - SMARTS Books Admin'
})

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

const fetchAdmins = async () => {
    loading.value = true

    try {
        const response = await $fetch<Promise<BooksResponse>>(
            `${baseUrl}/admin/books/get-all-books`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )

        books.value = response.data.books
    } finally {
        loading.value = false
    }
}

fetchAdmins()
</script>

<template>
    <DataTable
        :data="books"
        :columns="bookColumns"
        :loading="loading"
        emptyMessage="No books found"
    />
</template>
