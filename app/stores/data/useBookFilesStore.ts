export const useBookFileFilesStore = defineStore('book-files', () => {
  const runtimeConfig = useRuntimeConfig()
  const baseUrl = runtimeConfig.public.baseApiUrl
  const token = useCookie('token')

  // --- State ---
  const bookFilesList = ref<FileItem[]>([])
  const bookFile = ref<FileItem | null>(null)
  const totalCount = ref(0)

  // --- Actions ---
  const fetchBookFiles = async ({
    page = 1,
    limit = 20,
    search = '',
    bookId,
    status,
    format
  }: FilesQuery = {}) => {
    const queryParams: FilesQuery = {
      page,
      limit,
      ...(search ? { search } : {}),
      ...(bookId ? { bookId } : {}),
      ...(status ? { status } : {}),
      ...(format ? { format } : {})
    }

    const response = await $fetch<FilesResponse>(
      `${baseUrl}/api/v1/admin/book-files/get-all-files`,
      {
        headers: {
          Authorization: `Bearer ${token.value}`
        },
        query: queryParams
      }
    )

    bookFilesList.value = response.data.bookFiles
    totalCount.value = response.data.totalCount
    return response.data
  }

  const fetchBookFileById = async (id: string): Promise<FileItem> => {
    const response = await $fetch<FileByIdResponse>(
      `${baseUrl}/admin/book-files/get-file-by-id/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token.value}`
        }
      }
    )
    bookFile.value = response.data
    return response.data
  }

  const createMultipleBookFiles = async (payload: CreateMultipleFilesPayload) => {
    return await $fetch(`${baseUrl}/admin/book-files/create-multiple-book-files`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token.value}`
      },
      body: payload
    })
  }

  const updateBookFile = async (id: string, payload: FilePayload) => {
    return await $fetch(`${baseUrl}/admin/book-files/update-file/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token.value}`
      },
      body: payload
    })
  }

  const deleteBookFile = async (id: string) => {
    return await $fetch(`${baseUrl}/admin/book-files/delete-file/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token.value}`
      }
    })
  }

  return {
    bookFilesList,
    bookFile,
    totalCount,
    fetchBookFiles,
    fetchBookFileById,
    createMultipleBookFiles,
    updateBookFile,
    deleteBookFile
  }
})
