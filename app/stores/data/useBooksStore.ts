import type {
  BookItem,
  BooksQuery,
  BooksResponse,
  BookByIdResponse,
  BookPayload,
  CreateMultipleBooksPayload
} from '~/types/Book'

export const useBooksStore = defineStore('books', () => {
  const runtimeConfig = useRuntimeConfig()
  const baseUrl = runtimeConfig.public.baseApiUrl
  const token = useCookie('token')

  // --- State ---
  const booksList = ref<BookItem[]>([])
  const book = ref<BookItem | null>(null)
  const totalCount = ref(0)

  // --- Actions ---
  const fetchBooks = async (page = 1, limit = 20, search = '') => {
    const queryParams: BooksQuery = {
      page,
      limit,
      ...(search ? { search } : {})
    }

    const response = await $fetch<BooksResponse>(`${baseUrl}/admin/books/get-all-books`, {
      headers: {
        Authorization: `Bearer ${token.value}`
      },
      query: queryParams
    })

    booksList.value = response.data.books
    totalCount.value = response.data.totalCount
    return response.data
  }

  const fetchBookById = async (id: string): Promise<BookItem> => {
    const response = await $fetch<BookByIdResponse>(`${baseUrl}/admin/books/get-book-by-id/${id}`, {
      headers: {
        Authorization: `Bearer ${token.value}`
      }
    })
    book.value = response.data
    return response.data
  }

  const createMultipleBooks = async (payload: CreateMultipleBooksPayload) => {
    return await $fetch(`${baseUrl}/admin/books/create-multiple-books`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token.value}`
      },
      body: payload
    })
  }

  const updateBook = async (id: string, payload: BookPayload) => {
    return await $fetch(`${baseUrl}/admin/books/update-book/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token.value}`
      },
      body: payload
    })
  }

  const deleteBookApi = async (id: string) => {
    return await $fetch(`${baseUrl}/admin/books/delete-book/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token.value}`
      }
    })
  }

  return {
    booksList,
    book,
    totalCount,
    fetchBooks,
    fetchBookById,
    createMultipleBooks,
    updateBook,
    deleteBookApi
  }
})
