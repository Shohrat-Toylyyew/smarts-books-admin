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

const adminColumns = ref<Column[]>([
    { key: 'username', label: 'Username' },
    { key: 'fullName', label: 'Full Name' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status' }
])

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
    <DataTable :data="admins" :columns="adminColumns" />
</template>
