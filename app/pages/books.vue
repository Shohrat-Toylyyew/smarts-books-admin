<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import type {
    BookItem,
    BooksResponse,
    BookByIdResponse,
    CreateMultipleBooksPayload,
    BookPayload,
    BooksQuery
} from '~/types/Book'
import type { AuthorListItem, AuthorsResponse } from '~/types/Author'
import type { SerieItem, SeriesResponse } from '~/types/Serie'
import type { GenreItem, GenresResponse } from '~/types/Genre'
import ModalEdit from '~/components/modal/books/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/books/ModalView.vue'
import { useBookSchema } from '~/composables/schema/useBookSchema'
import { useBookColumns } from '~/composables/columns/useBookColumns'
import { Page } from '~/types/enums/Page'
import DataTable from '~/components/DataTable.vue'

definePageMeta({
    page: 'Books'
})
useHead({
    title: 'Books - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const baseFileUrl = useRuntimeConfig().public.baseFileUrl
const token = useCookie('token')
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const { performWithLoading, isLoading, LOADING_KEYS } = usePerformWithLoading()
const { bookSchema } = useBookSchema()
const { bookColumns } = useBookColumns()

// --- State ---
const booksList = ref<BookItem[]>([])
const book = ref<BookItem | null>(null)
const editingBookId = ref<string | null>(null)
const deletingBook = ref<BookItem | null>(null)

const authors = ref<AuthorListItem[]>([])
const series = ref<SerieItem[]>([])
const genres = ref<GenreItem[]>([])

const isEditing = computed(() => editingBookId.value !== null)

// --- Global Header Integration ---
const {
    searchQuery: search,
    searchPlaceholder,
    createButtonText,
    createButtonAction
} = useHeaderState()

searchPlaceholder.value = 'Search books...'
createButtonText.value = 'Create Books'
createButtonAction.value = () => handleOpenCreateModal()
// ---------------------------------

onMounted(() => {
    paginationStore.setPageKey(Page.BOOK)
    fetchDependencies()
})

// --- Data Fetching ---
const fetchBooks = async () => {
    await performWithLoading(LOADING_KEYS.isLoadData, async () => {
        const queryParams: BooksQuery = {
            page: currentPage.value,
            limit: limit.value,
            ...(search.value ? { search: search.value } : {})
        }

        const response = await $fetch<BooksResponse>(`${baseUrl}/admin/books/get-all-books`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
        })

        booksList.value = response.data.books
        totalItems.value = response.data.totalCount
    })
}

const fetchDependencies = async () => {
    try {
        const [authorsRes, seriesRes, genresRes] = await Promise.all([
            $fetch<AuthorsResponse>(`${baseUrl}/admin/authors/get-all-authors`, {
                headers: { Authorization: `Bearer ${token.value}` }
            }),
            $fetch<SeriesResponse>(`${baseUrl}/admin/series/get-all-series`, {
                headers: { Authorization: `Bearer ${token.value}` }
            }),
            $fetch<GenresResponse>(`${baseUrl}/admin/genres/get-all-genres`, {
                headers: { Authorization: `Bearer ${token.value}` }
            })
        ])
        authors.value = authorsRes.data.authors
        series.value = seriesRes.data.series
        genres.value = genresRes.data.genres
    } catch (error) {
        console.error('Failed to fetch book dependencies', error)
    }
}

const fetchBookById = async (id: string): Promise<BookItem | null> => {
    try {
        const response = await $fetch<BookByIdResponse>(
            `${baseUrl}/admin/books/get-book-by-id/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )
        book.value = response.data
        return response.data
    } catch (error: unknown) {
        const err = error as { data?: { message?: string } }
        toast.add({
            title: 'Error',
            description: err.data?.message || 'Failed to fetch book details',
            color: 'error'
        })
        return null
    }
}

// --- Lifecycle & Watchers ---
watch([currentPage, limit], fetchBooks)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(fetchBooks, 400)
})

fetchBooks()

const initialValues: BookPayload = {
    nameEn: '',
    nameRu: '',
    nameTr: '',
    nameTk: '',
    coverImage: null,
    aboutBookEn: null,
    aboutBookRu: null,
    aboutBookTr: null,
    aboutBookTk: null,
    publishYear: new Date().getFullYear(),
    serieId: '',
    authorId: '',
    genreIds: []
}

const { handleSubmit, isSubmitting, resetForm } = useForm({
    validationSchema: bookSchema,
    initialValues: {
        books: [initialValues]
    }
})

const { fields, push, remove } = useFieldArray('books')

// --- Modal & Action Handlers ---
const handleOpenCreateModal = () => {
    editingBookId.value = null
    book.value = null
    resetForm({
        values: {
            books: [initialValues]
        }
    })
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleViewClick = async (bookListItem: BookItem) => {
    const fetchedBook = await fetchBookById(bookListItem.id)
    if (!fetchedBook) return
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalView)
}

const handleViewModalClose = () => {
    book.value = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalView)
}

const handleSwitchToEditFromView = async () => {
    if (!book.value) return
    const fetchedBook = book.value
    handleViewModalClose()

    editingBookId.value = fetchedBook.id

    resetForm({
        values: {
            books: [
                {
                    nameEn: fetchedBook.nameEn,
                    nameRu: fetchedBook.nameRu,
                    nameTr: fetchedBook.nameTr,
                    nameTk: fetchedBook.nameTk,
                    coverImage: fetchedBook.coverImage,
                    aboutBookEn: fetchedBook.aboutBookEn,
                    aboutBookRu: fetchedBook.aboutBookRu,
                    aboutBookTr: fetchedBook.aboutBookTr,
                    aboutBookTk: fetchedBook.aboutBookTk,
                    publishYear: fetchedBook.publishYear,
                    serieId: fetchedBook.serieId,
                    authorId: fetchedBook.authorId,
                    genreIds: fetchedBook.genreIds
                }
            ]
        }
    })

    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleEditClick = async (bookListItem: BookItem) => {
    const fetchedBook = await fetchBookById(bookListItem.id)
    if (!fetchedBook) return

    editingBookId.value = fetchedBook.id

    resetForm({
        values: {
            books: [
                {
                    nameEn: fetchedBook.nameEn,
                    nameRu: fetchedBook.nameRu,
                    nameTr: fetchedBook.nameTr,
                    nameTk: fetchedBook.nameTk,
                    coverImage: fetchedBook.coverImage,
                    aboutBookEn: fetchedBook.aboutBookEn,
                    aboutBookRu: fetchedBook.aboutBookRu,
                    aboutBookTr: fetchedBook.aboutBookTr,
                    aboutBookTk: fetchedBook.aboutBookTk,
                    publishYear: fetchedBook.publishYear,
                    serieId: fetchedBook.serieId,
                    authorId: fetchedBook.authorId,
                    genreIds: fetchedBook.genreIds
                }
            ]
        }
    })

    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleModalClose = () => {
    editingBookId.value = null
    book.value = null
    resetForm()
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleDeleteClick = (bookItem: BookItem) => {
    deletingBook.value = bookItem
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalConfirm)
}

const handleDeleteModalClose = () => {
    deletingBook.value = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalConfirm)
}

// --- API Mutations ---
const handleSave = handleSubmit(async (values) => {
    try {
        const formattedBooks = values.books.map((item) => ({
            ...item,
            publishYear: Number(item.publishYear),
            genreIds: item.genreIds.map(Number)
        }))

        if (isEditing.value && editingBookId.value !== null) {
            const payload: BookPayload = formattedBooks[0] ?? initialValues

            await $fetch(`${baseUrl}/admin/books/update-book/${editingBookId.value}`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                body: payload
            })

            toast.add({
                title: 'Success',
                description: 'Successfully updated book',
                color: 'success'
            })
        } else {
            const payload: CreateMultipleBooksPayload = {
                books: formattedBooks
            }

            await $fetch(`${baseUrl}/admin/books/create-multiple-books`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                body: payload
            })

            toast.add({
                title: 'Success',
                description: `Successfully created ${formattedBooks.length} book(s)`,
                color: 'success'
            })
        }

        handleModalClose()
        fetchBooks()
    } catch (error: unknown) {
        let errorMessage = 'An unexpected error occurred'
        const err = error as { data?: { message?: string } }
        if (err.data?.message) {
            errorMessage = err.data.message
        }

        toast.add({
            title: 'Error',
            description: errorMessage,
            color: 'error'
        })
    }
})

const confirmDelete = async () => {
    if (!deletingBook.value) return

    await performWithLoading(LOADING_KEYS.isConfirm, async () => {
        try {
            await $fetch(`${baseUrl}/admin/books/delete-book/${deletingBook.value?.id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            })

            booksList.value = booksList.value?.filter((item) => item.id !== deletingBook.value?.id)
            totalItems.value -= 1

            toast.add({
                title: 'Success',
                description: 'Successfully deleted book',
                color: 'success'
            })

            handleDeleteModalClose()
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } }
            toast.add({
                title: 'Error',
                description: err.data?.message || 'An unexpected error occurred',
                color: 'error'
            })
        }
    })
}
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        <DataTable
            :data="booksList"
            :columns="bookColumns"
            :loading="isLoading(LOADING_KEYS.isLoadData)"
            empty-message="No books found"
            @view="handleViewClick"
            @edit="handleEditClick"
            @delete="handleDeleteClick"
        />

        <!-- View Modal -->
        <ModalView
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalView)"
            :book="book"
            :base-file-url="baseFileUrl"
            @close="handleViewModalClose"
            @edit="handleSwitchToEditFromView"
        />

        <!-- Add/Edit Modal -->
        <ModalEdit
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            :is-editing="isEditing"
            :is-submitting="isSubmitting"
            :fields="fields"
            :initial-values="initialValues"
            :authors="authors"
            :series="series"
            :genres="genres"
            @save="handleSave"
            @close="handleModalClose"
            @push="push"
            @remove="remove"
        />

        <!-- Delete Confirmation Modal -->
        <ModalConfirmDelete
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
            :loading="isLoading(LOADING_KEYS.isConfirm)"
            :name="deletingBook?.nameEn"
            :page="Page.BOOK"
            @save="confirmDelete"
            @close="handleDeleteModalClose"
        />
    </div>
</template>
