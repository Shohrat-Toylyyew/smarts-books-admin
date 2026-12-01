// app/types/Serie.ts
export interface SeriesQuery {
    page?: number
    limit?: number
    search?: string
}

interface SerieBase {
    nameEn: string
    nameRu: string
    nameTk: string
}

export interface SeriePayload extends SerieBase {
    aboutSerieEn?: string | null
    aboutSerieRu?: string | null
    aboutSerieTk?: string | null
    startYear?: number | null
    endYear?: number | null
    authorId?: string | null
}

export interface SerieItem extends SerieBase {
    id: string
    aboutSerieEn: string | null
    aboutSerieRu: string | null
    aboutSerieTk: string | null
    startYear: number | null
    endYear: number | null
    authorId: string | null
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
