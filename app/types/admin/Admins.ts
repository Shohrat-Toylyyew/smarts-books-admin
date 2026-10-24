import type { Role } from './Role'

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
