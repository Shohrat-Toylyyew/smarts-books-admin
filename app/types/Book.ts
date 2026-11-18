export interface BooksQuery {
    page?: number
    limit?: number
    search?: string
}

export interface BookPayload {
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    coverImage?: string | null
    aboutBookEn?: string | null
    aboutBookRu?: string | null
    aboutBookTr?: string | null
    aboutBookTk?: string | null
    publishYear: number
    serieId: string
    authorId: string
    genreIds: number[]
}

export interface BookItem {
    id: string
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    coverImage: string | null
    aboutBookEn: string | null
    aboutBookRu: string | null
    aboutBookTr: string | null
    aboutBookTk: string | null
    publishYear: number
    serieId: string
    authorId: string
    genreIds: number[]
    createdAt: string
    updatedAt: string
}

export interface BooksListData {
    books: BookItem[]
    totalCount: number
}

export interface BooksResponse {
    status: string
    message: string
    data: BooksListData
}

export interface BookByIdResponse {
    status: string
    message: string
    data: BookItem
}

export interface CreateMultipleBooksPayload {
    books: BookPayload[]
}
