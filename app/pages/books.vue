<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import type { BookItem, CreateMultipleBooksPayload, BookPayload } from '~/types/Book'
import ModalEdit from '~/components/modal/books/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/books/ModalView.vue'
import { useBookSchema } from '~/composables/schema/useBookSchema'
import { useBookColumns } from '~/composables/columns/useBookColumns'
import { Page } from '~/types/enums/Page'
import DataTable from '~/components/DataTable.vue'
import { useBooksStore } from '~/stores/data/useBooksStore'
import { useAuthorStore } from '~/stores/data/useAuthorStore'
import { useSerieStore } from '~/stores/data/useSerieStore'
import { useGenreStore } from '~/stores/data/useGenreStore'

definePageMeta({
  page: 'Books'
})
useHead({
  title: 'Books - SMARTS Books Admin'
})

const baseFileUrl = useRuntimeConfig().public.baseFileUrl
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const bookStore = useBooksStore()
const authorStore = useAuthorStore()
const serieStore = useSerieStore()
const genreStore = useGenreStore()

const { booksList, book, totalCount } = storeToRefs(bookStore)
const { authorsList } = storeToRefs(authorStore)
const { seriesList } = storeToRefs(serieStore)
const { genresList } = storeToRefs(genreStore)
const { performWithLoading, isLoading, LOADING_KEYS } = usePerformWithLoading()
const { bookSchema } = useBookSchema()
const { bookColumns } = useBookColumns()

// --- State ---
const editingBookId = ref<string | null>(null)
const deletingBook = ref<BookItem | null>(null)

const isEditing = computed(() => editingBookId.value !== null)

const { getLocalized } = useLocalizedField()
const { getName } = useLocalizedName()

// Table display: resolve foreign UUIDs to localized names while keeping the
// raw booksList (and its ids) intact for the edit/create forms.
const formattedBooksList = computed<BookItem[]>(() =>
  booksList.value.map((book: BookItem) => ({
    ...book,
    authorId: getName(authorsList.value, book.authorId, {
      labelField: 'name',
      fallback: ''
    }),
    serieId: getName(seriesList.value, book.serieId, {
      labelField: 'name',
      fallback: ''
    })
  }))
)

// --- Global Header Integration ---
const {
  searchQuery: search,
  searchPlaceholder,
  createButtonText,
  showCreateButton,
  createButtonAction
} = useHeaderState()

searchPlaceholder.value = 'Search books...'
createButtonText.value = 'Create Books'
showCreateButton.value = true
createButtonAction.value = () => handleOpenCreateModal()
// ---------------------------------

onMounted(() => {
  paginationStore.setPageKey(Page.BOOK)
  fetchDependencies()
})

// --- Data Fetching ---
const fetchBooks = async () => {
  await performWithLoading(LOADING_KEYS.isLoadData, async () => {
    await bookStore.fetchBooks(currentPage.value, limit.value, search.value)
    totalItems.value = totalCount.value
  })
}

const fetchDependencies = async () => {
  try {
    await Promise.all([
      authorStore.fetchAuthors(1, 100),
      serieStore.fetchSeries(1, 100),
      genreStore.fetchGenres(1, 100)
    ])
  } catch (error) {
    console.error('Failed to fetch book dependencies', error)
  }
}

const fetchBookById = async (id: string): Promise<BookItem | null> => {
  try {
    return await bookStore.fetchBookById(id)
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
  nameTk: '',
  coverImage: null,
  aboutBookEn: null,
  aboutBookRu: null,
  aboutBookTk: null,
  publishYear: null,
  serieId: null,
  authorId: null,
  genres: null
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
          nameTk: fetchedBook.nameTk,
          coverImage: fetchedBook.coverImage,
          aboutBookEn: fetchedBook.aboutBookEn,
          aboutBookRu: fetchedBook.aboutBookRu,
          aboutBookTk: fetchedBook.aboutBookTk,
          publishYear: fetchedBook.publishYear,
          serieId: fetchedBook.serieId,
          authorId: fetchedBook.authorId,
          genres: fetchedBook.genres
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
          nameTk: fetchedBook.nameTk,
          coverImage: fetchedBook.coverImage,
          aboutBookEn: fetchedBook.aboutBookEn,
          aboutBookRu: fetchedBook.aboutBookRu,
          aboutBookTk: fetchedBook.aboutBookTk,
          publishYear: fetchedBook.publishYear,
          serieId: fetchedBook.serieId,
          authorId: fetchedBook.authorId,
          genres: fetchedBook.genres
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
    const formattedBooks = values.books.map((item) => {
      const parsedGenres = Array.isArray(item.genres)
        ? item.genres.map(Number).filter((id) => !Number.isNaN(id))
        : []

      return {
        ...item,
        genres: parsedGenres.length > 0 ? parsedGenres : null
      }
    })

    if (isEditing.value && editingBookId.value !== null) {
      const payload: BookPayload = formattedBooks[0] ?? initialValues

      await bookStore.updateBook(editingBookId.value, payload)

      toast.add({
        title: 'Success',
        description: 'Successfully updated book',
        color: 'success'
      })
    } else {
      const payload: CreateMultipleBooksPayload = {
        books: formattedBooks
      }

      await bookStore.createMultipleBooks(payload)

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
      await bookStore.deleteBookApi(deletingBook.value!.id)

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
      :data="formattedBooksList"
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
      :authors="authorsList"
      :series="seriesList"
      :genres="genresList"
      @save="handleSave"
      @close="handleModalClose"
      @push="push"
      @remove="remove"
    />

    <!-- Delete Confirmation Modal -->
    <ModalConfirmDelete
      :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
      :loading="isLoading(LOADING_KEYS.isConfirm)"
      :name="getLocalized(deletingBook, 'name')"
      :page="Page.BOOK"
      @save="confirmDelete"
      @close="handleDeleteModalClose"
    />
  </div>
</template>
