export interface SeriesQuery {
    page?: number
    limit?: number
    search?: string
}

export interface SerieItem {
    id: string
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    aboutSerieEn: string
    aboutSerieRu: string
    aboutSerieTr: string
    aboutSerieTk: string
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
