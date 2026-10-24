<script lang="ts" setup>
import type { AdminItem, AdminsListData, AdminsResponse } from '~/types/admin/Admins'

const config = useRuntimeConfig()
const token = useCookie('token')

definePageMeta({
    layout: 'admin',
    page: 'Admins'
})
useHead({
    title: 'Admins - SMARTS Books Admin'
})

const admins = ref<AdminItem[]>()

const fetchAdmins = async () => {
    const response = await $fetch<Promise<AdminsResponse>>(
        `${config.public.baseApiUrl}/admin/admins/get-all-admins`,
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
