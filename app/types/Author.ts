export interface AuthorsQuery {
    page?: number
    limit?: number
    search?: string
}

export interface AuthorPayload {
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    authorImage?: string | null
    aboutAuthorEn?: string | null
    aboutAuthorRu?: string | null
    aboutAuthorTr?: string | null
    aboutAuthorTk?: string | null
    birthYear: number
    deathYear?: number | null
}

// Lightweight item returned by get-all-authors
export interface AuthorListItem {
    id: string
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    authorImage: string | null
    birthYear: number
    deathYear: number | null
}

// Full author entity returned by get-author-by-id
export interface Author extends AuthorListItem {
    aboutAuthorEn: string | null
    aboutAuthorRu: string | null
    aboutAuthorTr: string | null
    aboutAuthorTk: string | null
}

export interface AuthorsListData {
    authors: AuthorListItem[]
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
    data: Author
}

export interface CreateMultipleAuthorsPayload {
    authors: AuthorPayload[]
}
