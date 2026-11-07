import type { Role } from './enums/Role'

export interface AdminsQuery {
    page?: number
    limit?: number
    search?: string
    status?: boolean
}

export interface AdminItem {
    id: string
    username: string
    fullName: string
    role: Role
    avatar: string
    status: boolean
}

export interface AdminsListData {
    admins: AdminItem[]
    totalCount: number
}

export interface AdminsResponse {
    status: string
    message: string
    data: AdminsListData
}
