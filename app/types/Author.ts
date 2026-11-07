export interface AuthorsQuery {
    page?: number
    limit?: number
    search?: string
}

export interface AuthorItem {
    id: string
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    authorImage: string
    aboutAuthorEn: string
    aboutAuthorRu: string
    aboutAuthorTr: string
    aboutAuthorTk: string
    birthYear: number
    deathYear: number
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
