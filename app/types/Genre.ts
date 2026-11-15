export interface GenresQuery {
    page?: number
    limit?: number
    search?: string
}

export interface GenrePayload {
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
}

export interface GenreItem {
    id: number
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
}

export interface GenresListData {
    genres: GenreItem[]
    totalCount: number
}

export interface GenresResponse {
    status: string
    message: string
    data: GenresListData
}

export interface GenreByIdResponse {
    status: string
    message: string
    data: GenreItem
}

export interface CreateMultipleGenresPayload {
    genres: GenrePayload[]
}
