import type { FileStatus } from './enums/FileStatus'
import type { BookFormat } from './enums/Format'
import type { Language } from './enums/Language'

export interface FilesQuery {
    page?: number
    limit?: number
    search?: string
    bookId?: string
    status?: FileStatus
    format?: BookFormat
}

export interface FileItem {
    id: string
    fileUrl: string
    fileSizeByte: number
    format: BookFormat
    language: Language
    status: FileStatus
    downloadCount: number
    bookId: string
    uploaderId: string
    createdAt: string
    updatedAt: string
}

export interface FilesListData {
    bookFiles: FileItem[]
    totalCount: number
}

export interface FilesResponse {
    status: string
    message: string
    data: FilesListData
}
