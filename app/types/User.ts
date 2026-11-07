export interface UsersQuery {
    page?: number
    limit?: number
    search?: string
    status?: boolean
}

export interface UserItem {
    id: string
    username: string
    fullName: string
    email: string
    avatar: string
    status: boolean
    createdAt: string
    updatedAt: string
}

export interface UsersListData {
    users: UserItem[]
    totalCount: number
}

export interface UsersResponse {
    status: string
    message: string
    data: UsersListData
}
