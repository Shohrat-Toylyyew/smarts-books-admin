// app/stores/data/useAuthorStore.ts
export const useAuthorStore = defineStore('author', () => {
    const runtimeConfig = useRuntimeConfig()
    const baseUrl = runtimeConfig.public.baseApiUrl
    const token = useCookie('token')

    // --- State ---
    const authorsList = ref<AuthorItem[]>([])
    const author = ref<AuthorItem | null>(null)
    const totalCount = ref(0)

    // --- Actions ---
    const fetchAuthors = async (page = 1, limit = 20, search = '') => {
        const queryParams: AuthorsQuery = {
            page,
            limit,
            ...(search ? { search } : {})
        }

        const response = await $fetch<AuthorsResponse>(`${baseUrl}/admin/authors/get-all-authors`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
        })

        authorsList.value = response.data.authors
        totalCount.value = response.data.totalCount
        return response.data
    }

    const fetchAuthorById = async (id: string): Promise<AuthorItem> => {
        const response = await $fetch<AuthorByIdResponse>(
            `${baseUrl}/admin/authors/get-author-by-id/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )
        author.value = response.data
        return response.data
    }

    const createMultipleAuthors = async (payload: CreateMultipleAuthorsPayload) => {
        return await $fetch(`${baseUrl}/admin/authors/create-multiple-authors`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            body: payload
        })
    }

    const updateAuthor = async (id: string, payload: AuthorPayload) => {
        return await $fetch(`${baseUrl}/admin/authors/update-author/${id}`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            body: payload
        })
    }

    const deleteAuthor = async (id: string) => {
        return await $fetch(`${baseUrl}/admin/authors/delete-author/${id}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token.value}`
            }
        })
    }

    return {
        authorsList,
        author,
        totalCount,
        fetchAuthors,
        fetchAuthorById,
        createMultipleAuthors,
        updateAuthor,
        deleteAuthor
    }
})
