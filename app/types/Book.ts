export interface BooksQuery {
    page?: number
    limit?: number
    search?: string
}

interface BookBase {
    nameEn: string
    nameRu: string
    nameTk: string
    publishYear: number
    genreIds: number[]
}

export interface BookPayload extends BookBase {
    coverImage?: string | null
    aboutBookEn?: string | null
    aboutBookRu?: string | null
    aboutBookTk?: string | null
    serieId?: string | null
    authorId?: string | null
}

export interface BookItem extends BookBase {
    id: string
    coverImage: string | null
    aboutBookEn: string | null
    aboutBookRu: string | null
    aboutBookTk: string | null
    serieId: string | null
    authorId: string | null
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
