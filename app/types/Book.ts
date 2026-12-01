export interface BooksQuery {
  page?: number
  limit?: number
  search?: string
}

interface BookBase {
  nameEn: string
  nameRu: string
  nameTk: string
}

export interface BookPayload extends BookBase {
  coverImage?: string | null
  aboutBookEn?: string | null
  aboutBookRu?: string | null
  aboutBookTk?: string | null
  serieId?: string | null
  authorId?: string | null
  genres?: number[] | null
  publishYear?: number | null
}

export interface BookItem extends BookBase {
  id: string
  coverImage: string | null
  aboutBookEn: string | null
  aboutBookRu: string | null
  aboutBookTk: string | null
  serieId: string | null
  authorId: string | null
  genres: number[] | null
  publishYear: number | null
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
