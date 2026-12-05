<script lang="ts" setup>
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { UserItem } from '~/types/User'
import { Page } from '~/types/enums/Page'
import DataTable from '~/components/DataTable.vue'
import ModalEditUserStatus from '~/components/modal/users/ModalEditUserStatus.vue'
import { useUserColumns } from '~/composables/columns/useUserColumns'
import { useUsersStore } from '~/stores/data/useUsersStore'
import { useToggleStore } from '~/stores/useToggleStore'
import { usePaginationStore } from '~/stores/usePaginationStore'
import { useHeaderState } from '~/composables/useHeaderState'
import { usePerformWithLoading } from '~/composables/usePerformWithLoading'

definePageMeta({
  page: 'Users'
})
useHead({
  title: 'Users - SMARTS Books Admin'
})

const route = useRoute()
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const { isLoading, LOADING_KEYS, performWithLoading } = usePerformWithLoading()
const userStore = useUsersStore()
const { usersList, totalCount } = storeToRefs(userStore)
const { userColumns } = useUserColumns()

const { searchQuery: search, searchPlaceholder, showCreateButton, onTabChange } = useHeaderState()

const tabs = useState<{ label: string; value: string | boolean }[]>('header-tabs', () => [])
const activeTab = useState<string | boolean | null>('header-active-tab', () => null)

searchPlaceholder.value = 'Search users...'
showCreateButton.value = false

// --- Tabs configuration ---
const userTabs = [
  { label: 'All', value: null as unknown as string | boolean },
  { label: 'Accepted', value: true as string | boolean },
  { label: 'Blocked', value: false as string | boolean }
]

tabs.value = userTabs

const parsedStatus: boolean | null =
  route.query.status === 'true' ? true : route.query.status === 'false' ? false : null

activeTab.value = parsedStatus

const handleTabChange = (val: string | boolean): void => {
  const nextStatus = val === true ? 'true' : val === false ? 'false' : null
  navigateTo({
    query: { ...route.query, status: nextStatus ?? undefined }
  })
}

onTabChange.value = handleTabChange

const editingUser = ref<UserItem | null>(null)

const { totalItems, limit, currentPage } = storeToRefs(paginationStore)

onMounted(() => {
  paginationStore.setPageKey(Page.USER)
})

const loadUsersData = async () => {
  await performWithLoading(LOADING_KEYS.isLoadData, async () => {
    try {
      let parsedStatus: boolean | undefined = undefined
      if (route.query.status === 'true') parsedStatus = true
      else if (route.query.status === 'false') parsedStatus = false

      await userStore.fetchUsers(currentPage.value, limit.value, search.value, parsedStatus)
      totalItems.value = totalCount.value
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } }
      toast.add({
        title: 'Error',
        description: err.data?.message || 'Failed to fetch users',
        color: 'error'
      })
    }
  })
}

const openStatusModal = async (row: UserItem) => {
  editingUser.value = null
  try {
    const fetched = await userStore.fetchUserById(row.id)
    editingUser.value = { ...fetched }
  } catch (error: unknown) {
    const err = error as { data?: { message?: string } }
    toast.add({
      title: 'Error',
      description: err.data?.message || 'Failed to fetch user details',
      color: 'error'
    })
    return
  }

  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleCloseStatusModal = () => {
  editingUser.value = null
  toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleSaveStatus = async (status: boolean) => {
  const user = editingUser.value
  if (!user) return

  await performWithLoading(LOADING_KEYS.isConfirm, async () => {
    try {
      await userStore.updateUserStatus(user.id, { status })

      toast.add({
        title: 'Success',
        description: 'Successfully updated user status',
        color: 'success'
      })

      const currentUser = usersList.value.find((u) => u.id === user.id)
      if (currentUser) {
        currentUser.status = status
      }
      editingUser.value = { ...editingUser.value!, status }

      handleCloseStatusModal()
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } }
      toast.add({
        title: 'Error',
        description: err.data?.message || 'Failed to update user status',
        color: 'error'
      })
    }
  })
}

watch([currentPage, limit], loadUsersData)

watch(
  () => route.query.status,
  () => {
    currentPage.value = 1
    loadUsersData()
  }
)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
  currentPage.value = 1
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(loadUsersData, 400)
})

loadUsersData()
</script>

<template>
  <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
    <DataTable
      :data="usersList ?? []"
      :columns="userColumns"
      :loading="isLoading(LOADING_KEYS.isLoadData)"
      empty-message="No users found"
      :disable-edit="true"
      :disable-delete="true"
      @view="openStatusModal"
      @edit="openStatusModal"
    />

    <ModalEditUserStatus
      :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
      :user="editingUser"
      :loading="isLoading(LOADING_KEYS.isConfirm)"
      @save="handleSaveStatus"
      @close="handleCloseStatusModal"
    />
  </div>
</template>
