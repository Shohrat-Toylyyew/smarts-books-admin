// app/stores/data/useSerieStore.ts
import type {
    SerieItem,
    SeriesQuery,
    SeriesResponse,
    SerieByIdResponse,
    CreateMultipleSeriesPayload,
    SeriePayload
} from '~/types/Serie'

export const useSerieStore = defineStore('serie', () => {
    const runtimeConfig = useRuntimeConfig()
    const baseUrl = runtimeConfig.public.baseApiUrl
    const token = useCookie('token')

    // --- State ---
    const seriesList = ref<SerieItem[]>([])
    const serie = ref<SerieItem | null>(null)
    const totalCount = ref(0)

    // --- Actions ---
    const fetchSeries = async (page = 1, limit = 20, search = '') => {
        const queryParams: SeriesQuery = {
            page,
            limit,
            ...(search ? { search } : {})
        }

        const response = await $fetch<SeriesResponse>(`${baseUrl}/admin/series/get-all-series`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
        })

        seriesList.value = response.data.series
        totalCount.value = response.data.totalCount
        return response.data
    }

    const fetchSerieById = async (id: string): Promise<SerieItem> => {
        const response = await $fetch<SerieByIdResponse>(
            `${baseUrl}/admin/series/get-series-by-id/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )
        serie.value = response.data
        return response.data
    }

    const createMultipleSeries = async (payload: CreateMultipleSeriesPayload) => {
        return await $fetch(`${baseUrl}/admin/series/create-multiple-series`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            body: payload
        })
    }

    const updateSerie = async (id: string, payload: SeriePayload) => {
        return await $fetch(`${baseUrl}/admin/series/update-series/${id}`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            body: payload
        })
    }

    const deleteSerieApi = async (id: string) => {
        return await $fetch(`${baseUrl}/admin/series/delete-series/${id}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token.value}`
            }
        })
    }

    return {
        seriesList,
        serie,
        totalCount,
        fetchSeries,
        fetchSerieById,
        createMultipleSeries,
        updateSerie,
        deleteSerieApi
    }
})
