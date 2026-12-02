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

interface FileBase {
  fileUrl: string
  fileSizeByte: number
  format: BookFormat
}

export interface FilePayload extends FileBase {
  language?: Language | null
  bookId?: string | null
  uploaderId?: string | null
  status?: FileStatus
  downloadCount?: number
}

export interface FileItem extends FileBase {
  id: string
  language: Language | null
  bookId: string | null
  uploaderId: string | null
  status: FileStatus
  downloadCount: number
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

export interface FileByIdResponse {
  status: string
  message: string
  data: FileItem
}

export interface CreateMultipleFilesPayload {
  books: FilePayload[]
}
