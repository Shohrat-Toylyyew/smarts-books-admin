<script lang="ts" setup>
import type { AdminItem, AdminsListData, AdminsResponse } from '~/types/Admins'

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')

definePageMeta({
    page: 'Admins'
})
useHead({
    title: 'Admins - SMARTS Books Admin'
})

const admins = ref<AdminItem[]>()

const fetchAdmins = async () => {
    const response = await $fetch<Promise<AdminsResponse>>(
        `${baseUrl}/admin/admins/get-all-admins`,
        {
            headers: {
                Authorization: `Bearer ${token.value}`
            }
        }
    )

    admins.value = response.data.admins
}

fetchAdmins()
</script>

<template>
    <div class="">{{ admins }}</div>
</template>
