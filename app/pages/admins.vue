<script lang="ts" setup>
import type { AdminItem, AdminsListData, AdminsResponse } from '~/types/Admins'

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')

const admins = ref<AdminItem[]>()
const loading = ref(false)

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
    { key: 'avatar', label: 'Avatar' },
    { key: 'status', label: 'Status' }
])

const fetchAdmins = async () => {
    loading.value = true
    try {
        const response = await $fetch<Promise<AdminsResponse>>(
            `${baseUrl}/admin/admins/get-all-admins`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )
        admins.value = response.data.admins
    } finally {
        loading.value = false
    }
}

fetchAdmins()
</script>

<template>
    <DataTable
        :data="admins"
        :columns="adminColumns"
        :loading="loading"
        emptyMessage="No admins found"
    />
</template>
