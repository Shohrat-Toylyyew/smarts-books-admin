<script lang="ts" setup>
import type { AdminItem, AdminsResponse } from '~/types/Admin'

definePageMeta({
    page: 'Admins'
})
useHead({
    title: 'Admins - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const route = useRoute()

const admins = ref<AdminItem[]>()
const loading = ref(false)
const search = ref('')

onMounted(() => {
    paginationStore.setPageKey('admins')
})

const adminColumns = ref<Column[]>([
    { key: 'avatar', label: 'Avatar' },
    { key: 'username', label: 'Username' },
    { key: 'fullName', label: 'Full Name' },
    { key: 'role', label: 'Role' },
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
                page: currentPage.value,
                limit: limit.value,
                ...(search.value ? { search: search.value } : {}),
                ...(route.query.status ? { status: route.query.status } : {})
            }
        })
        admins.value = response.data.admins
        totalItems.value = response.data.totalCount
    } finally {
        loading.value = false
    }
}

watch([currentPage, limit], () => {
    fetchAdmins()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1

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
