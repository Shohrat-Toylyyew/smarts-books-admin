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
