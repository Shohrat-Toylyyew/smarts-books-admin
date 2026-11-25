export const useProfileStore = defineStore('profile', () => {
    const profile = ref<ProfileItem>()
    const token = useCookie('token')
    const toast = useToast()
    const baseUrl = useRuntimeConfig().public.baseApiUrl

    const fetchProfile = async () => {
        try {
            const { data } = await useFetch<ProfilesResponse>(`${baseUrl}/admin/profile`, {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            })
            profile.value = data.value?.data
        } catch (error: unknown) {
            let errorMessage = 'An unexpected error occurred'
            const err = error as { data?: { message?: string } }

            if (err.data?.message) {
                errorMessage = err.data.message
            }

            toast.add({
                title: 'Error',
                description: errorMessage,
                color: 'error'
            })
        }
    }

    fetchProfile()

    return { profile }
})
