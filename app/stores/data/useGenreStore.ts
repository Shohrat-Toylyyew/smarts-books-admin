// app/stores/data/useGenreStore.ts
export const useGenreStore = defineStore('genre', () => {
    const runtimeConfig = useRuntimeConfig()
    const baseUrl = runtimeConfig.public.baseApiUrl
    const token = useCookie('token')

    // --- State ---
    const genresList = ref<GenreItem[]>([])
    const genre = ref<GenreItem | null>(null)
    const totalCount = ref(0)

    // --- Actions ---
    const fetchGenres = async (page = 1, limit = 20, search = '') => {
        const queryParams: GenresQuery = {
            page,
            limit,
            ...(search ? { search } : {})
        }

        const response = await $fetch<GenresResponse>(`${baseUrl}/admin/genres/get-all-genres`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
        })

        genresList.value = response.data.genres
        totalCount.value = response.data.totalCount
        return response.data
    }

    const fetchGenreById = async (id: number): Promise<GenreItem> => {
        const response = await $fetch<GenreByIdResponse>(
            `${baseUrl}/admin/genres/get-genre-by-id/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )
        genre.value = response.data
        return response.data
    }

    const createMultipleGenres = async (payload: CreateMultipleGenresPayload) => {
        return await $fetch(`${baseUrl}/admin/genres/create-multiple-genres`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            body: payload
        })
    }

    const updateGenre = async (id: number, payload: GenrePayload) => {
        return await $fetch(`${baseUrl}/admin/genres/update-genre/${id}`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            body: payload
        })
    }

    const deleteGenreApi = async (id: number) => {
        return await $fetch(`${baseUrl}/admin/genres/delete-genre/${id}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token.value}`
            }
        })
    }

    return {
        genresList,
        genre,
        totalCount,
        fetchGenres,
        fetchGenreById,
        createMultipleGenres,
        updateGenre,
        deleteGenreApi
    }
})
