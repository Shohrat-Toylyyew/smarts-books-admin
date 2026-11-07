import type { Role } from './enums/Role'

export interface ProfileItem {
    id: number
    username: string
    fullName: string
    role: Role
    avatar: string | null
}

export interface ProfilesResponse {
    status: string
    message: string
    data: ProfileItem
}
