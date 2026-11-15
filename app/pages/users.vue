<script lang="ts" setup>
import { Page } from '~/types/enums/Page'

definePageMeta({
    page: 'Users'
})
useHead({
    title: 'Users - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const route = useRoute()
const toggleStore = useToggleStore()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)

onMounted(() => {
    paginationStore.setPageKey(Page.USER)
})

const users = ref<UserItem[]>()
const loading = ref(false)
const search = ref('')

const userColumns = ref<Column[]>([
    { key: 'username', label: 'Username' },
    { key: 'fullName', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'avatar', label: 'Avatar' },
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Signed At' },
    { key: 'updatedAt', label: 'Updated At' }
])

const fetchUsers = async () => {
    loading.value = true
    try {
        let parsedStatus: boolean | undefined = undefined
        if (route.query.status === 'true') {
            parsedStatus = true
        } else if (route.query.status === 'false') {
            parsedStatus = false
        }

        const queryParams: UsersQuery = {
            page: currentPage.value,
            limit: limit.value,
            ...(search.value ? { search: search.value } : {}),
            ...(parsedStatus !== undefined ? { status: parsedStatus } : {})
        }

        const response = await $fetch<UsersResponse>(`${baseUrl}/admin/users/get-all-users`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
        })
        users.value = response.data.users
        totalItems.value = response.data.totalCount
    } finally {
        loading.value = false
    }
}

watch([currentPage, limit], () => {
    fetchUsers()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(() => {
        fetchUsers()
    }, 400)
})

fetchUsers()
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        <DataTable
            :data="users"
            :columns="userColumns"
            :loading="loading"
            empty-message="No users found"
        />

        <Modal
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            title="Users"
            @close="toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)"
        ></Modal>
    </div>
</template>
