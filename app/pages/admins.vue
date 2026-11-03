<script lang="ts" setup>
import type { AdminItem, AdminsListData, AdminsResponse } from '~/types/Admins'

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const toggleStore = useToggleStore()

const admins = ref<AdminItem[]>()
const loading = ref(false)
const page = ref(1)
const limit = ref(20)
const search = ref('')
const totalCount = ref(0)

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
        const response = await $fetch<AdminsResponse>(`${baseUrl}/admin/admins/get-all-admins`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: {
                page: page.value,
                limit: limit.value,
                ...(search.value ? { search: search.value } : {})
            }
        })
        admins.value = response.data.admins
        totalCount.value = response.data.totalCount
    } finally {
        loading.value = false
    }
}

watch([page, limit], () => {
    fetchAdmins()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    page.value = 1

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(() => {
        fetchAdmins()
    }, 400)
})

fetchAdmins()
</script>

<template>
    <DataTable
        :data="admins"
        :columns="adminColumns"
        :loading="loading"
        emptyMessage="No admins found"
    />

    <Modal
        :isOpen="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
        title="Admins"
        @close="toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)"
    ></Modal>
</template>
