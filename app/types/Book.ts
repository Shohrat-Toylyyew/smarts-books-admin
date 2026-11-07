export interface BooksQuery {
    page?: number
    limit?: number
    search?: string
}

export interface BookItem {
    id: string
    nameEn: string
    nameRu: string
    nameTr: string
    nameTk: string
    coverImage: string
    aboutBookEn: string
    aboutBookRu: string
    aboutBookTr: string
    aboutBookTk: string
    publishYear: number
    serieId: string
    authorId: string
    genreId: number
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
