export interface AuthorsQuery {
    page?: number
    limit?: number
    search?: string
}

interface AuthorBase {
    nameEn: string
    nameRu: string
    nameTk: string
    birthYear: number
}

export interface AuthorPayload extends AuthorBase {
    authorImage?: string | null
    aboutAuthorEn?: string | null
    aboutAuthorRu?: string | null
    aboutAuthorTk?: string | null
    deathYear?: number | null
}

export interface AuthorItem extends AuthorBase {
    id: string
    authorImage: string | null
    aboutAuthorEn: string | null
    aboutAuthorRu: string | null
    aboutAuthorTk: string | null
    deathYear: number | null
}

export interface AuthorsListData {
    authors: AuthorItem[]
    totalCount: number
}

export interface AuthorsResponse {
    status: string
    message: string
    data: AuthorsListData
}

export interface AuthorByIdResponse {
    status: string
    message: string
    data: AuthorItem
}

export interface CreateMultipleAuthorsPayload {
    authors: AuthorPayload[]
}
