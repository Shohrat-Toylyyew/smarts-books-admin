export const useUsersStore = defineStore('users', () => {
  const runtimeConfig = useRuntimeConfig()
  const baseUrl = runtimeConfig.public.baseApiUrl
  const token = useCookie('token')

  // --- State ---
  const usersList = ref<UserItem[]>([])
  const user = ref<UserItem | null>(null)
  const totalCount = ref(0)

  // --- Actions ---
  const fetchUsers = async (page = 1, limit = 20, search = '', status?: boolean) => {
    const queryParams: UsersQuery = {
      page,
      limit,
      ...(search ? { search } : {}),
      ...(status !== undefined ? { status } : {})
    }

    const response = await $fetch<UsersResponse>(`${baseUrl}/admin/users/get-all-users`, {
      headers: {
        Authorization: `Bearer ${token.value}`
      },
      query: queryParams
    })

    usersList.value = response.data.users
    totalCount.value = response.data.totalCount
    return response.data
  }

  const fetchUserById = async (id: string): Promise<UserItem> => {
    const response = await $fetch<UserByIdResponse>(`${baseUrl}/admin/users/get-user-by-id/${id}`, {
      headers: {
        Authorization: `Bearer ${token.value}`
      }
    })
    user.value = response.data
    return response.data
  }

  const updateUserStatus = async (id: string, payload: UserStatusPayload) => {
    return await $fetch(`${baseUrl}/admin/users/update-user-status/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token.value}`
      },
      body: payload
    })
  }

  return {
    usersList,
    user,
    totalCount,
    fetchUsers,
    fetchUserById,
    updateUserStatus
  }
})
