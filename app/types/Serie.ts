// app/types/Serie.ts
export interface SeriesQuery {
    page?: number
    limit?: number
    search?: string
}

export interface SeriePayload {
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    aboutSerieEn?: string | null
    aboutSerieRu?: string | null
    aboutSerieTr?: string | null
    aboutSerieTk?: string | null
    startYear: number
    endYear: number
    authorId: string
}

export interface SerieItem {
    id: string
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    aboutSerieEn: string | null
    aboutSerieRu: string | null
    aboutSerieTr: string | null
    aboutSerieTk: string | null
    startYear: number
    endYear: number
    authorId: string
    createdAt: string
    updatedAt: string
}

export interface SeriesListData {
    series: SerieItem[]
    totalCount: number
}

export interface SeriesResponse {
    status: string
    message: string
    data: SeriesListData
}

export interface SerieByIdResponse {
    status: string
    message: string
    data: SerieItem
}

export interface CreateMultipleSeriesPayload {
    series: SeriePayload[]
}
