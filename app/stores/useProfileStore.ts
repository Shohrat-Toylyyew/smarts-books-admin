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
        } catch (error: any) {
            let errorMessage = 'An unexpected error occurred'

            if (error.data?.message) {
                errorMessage = error.data.message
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
