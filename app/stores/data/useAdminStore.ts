// app/stores/data/useAdminStore.ts
import type {
    AdminItem,
    AdminsQuery,
    AdminsResponse,
    AdminByIdResponse,
    CreateAdminResponse,
    AdminPayload
} from '~/types/Admin'

export const useAdminStore = defineStore('admin', () => {
    const runtimeConfig = useRuntimeConfig()
    const baseUrl = runtimeConfig.public.baseApiUrl
    const token = useCookie('token')

    // --- State ---
    const adminsList = ref<AdminItem[]>([])
    const admin = ref<AdminItem | null>(null)
    const totalCount = ref(0)

    // --- Actions ---
    const fetchAdmins = async (page = 1, limit = 20, search = '', status?: boolean) => {
        const queryParams: AdminsQuery = {
            page,
            limit,
            ...(search ? { search } : {}),
            ...(status !== undefined ? { status } : {})
        }

        const response = await $fetch<AdminsResponse>(`${baseUrl}/admin/admins/get-all-admins`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
        })

        adminsList.value = response.data.admins
        totalCount.value = response.data.totalCount
        return response.data
    }

    const fetchAdminById = async (id: string): Promise<AdminItem> => {
        const response = await $fetch<AdminByIdResponse>(
            `${baseUrl}/admin/admins/get-admin-by-id/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )
        admin.value = response.data
        return response.data
    }

    const createAdmin = async (payload: AdminPayload) => {
        return await $fetch<CreateAdminResponse>(`${baseUrl}/admin/admins/create-admin`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            body: payload
        })
    }

    const updateAdmin = async (id: string, payload: Partial<AdminPayload>) => {
        return await $fetch<CreateAdminResponse>(`${baseUrl}/admin/admins/update-admin/${id}`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            body: payload
        })
    }

    const deleteAdmin = async (id: string) => {
        return await $fetch(`${baseUrl}/admin/admins/delete-admin/${id}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token.value}`
            }
        })
    }

    return {
        adminsList,
        admin,
        totalCount,
        fetchAdmins,
        fetchAdminById,
        createAdmin,
        updateAdmin,
        deleteAdmin
    }
})
