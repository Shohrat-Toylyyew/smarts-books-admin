import type { Role } from './enums/Role'

export interface AdminsQuery {
    page?: number
    limit?: number
    search?: string
    status?: boolean
}

interface AdminBase {
    username: string
    fullName: string
    role: Role
}

export interface AdminPayload extends AdminBase {
    password: string
    status?: boolean
    avatar?: string | null
}

export interface AdminItem extends AdminBase {
    id: string
    avatar: string | null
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

export interface AdminByIdResponse {
    status: string
    message: string
    data: AdminItem
}

export interface CreateAdminResponse {
    status: string
    message: string
    data: {
        id: string
    }
}
