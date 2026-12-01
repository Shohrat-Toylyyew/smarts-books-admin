export interface GenresQuery {
    page?: number
    limit?: number
    search?: string
}

interface GenreBase {
    nameEn: string
    nameRu: string
    nameTk: string
}

export type GenrePayload = GenreBase

export interface GenreItem extends GenreBase {
    id: number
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
