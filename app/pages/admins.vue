<script lang="ts" setup>
import { useForm } from 'vee-validate'
import type { AdminItem, AdminPayload } from '~/types/Admin'
import { Role } from '~/types/enums/Role'
import ModalEdit from '~/components/modal/admins/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/admins/ModalView.vue'
import { useAdminSchema } from '~/composables/schema/useAdminSchema'
import { useAdminColumns } from '~/composables/columns/useAdminColumns'
import { Page } from '~/types/enums/Page'
import DataTable from '~/components/DataTable.vue'
import { useAdminStore } from '~/stores/data/useAdminStore'

definePageMeta({
  page: 'Admins'
})
useHead({
  title: 'Admins - SMARTS Books Admin'
})

const baseFileUrl = useRuntimeConfig().public.baseFileUrl
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const adminStore = useAdminStore()
const { isLoading, LOADING_KEYS, performWithLoading } = usePerformWithLoading()
const { adminColumns } = useAdminColumns()
const { roleOptions } = useEnums()

const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const { adminsList, admin, totalCount } = storeToRefs(adminStore)

const route = useRoute()

const {
  searchQuery: search,
  searchPlaceholder,
  showCreateButton,
  createButtonText,
  createButtonAction,
  onTabChange
} = useHeaderState()

const tabs = useState<{ label: string; value: string | boolean }[]>('header-tabs', () => [])
const activeTab = useState<string | boolean | null>('header-active-tab', () => null)

searchPlaceholder.value = 'Search admins...'
createButtonText.value = 'Create Admin'
createButtonAction.value = () => handleOpenCreateModal()
showCreateButton.value = true

// --- Tabs configuration ---
const adminTabs = [
  { label: 'All', value: null as unknown as string | boolean },
  { label: 'Accepted', value: true as string | boolean },
  { label: 'Blocked', value: false as string | boolean }
]

tabs.value = adminTabs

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

// --- State ---
const editingAdminId = ref<string | null>(null)
const deletingAdmin = ref<AdminItem | null>(null)

const isEditing = computed(() => editingAdminId.value !== null)

const { adminSchema } = useAdminSchema(isEditing)

// --- Global Header Integration ---

onMounted(() => {
  paginationStore.setPageKey(Page.ADMIN)
})

// --- Data Fetch Wrappers with Loading & Toast States ---
const loadAdminsData = async () => {
  await performWithLoading(LOADING_KEYS.isLoadData, async () => {
    try {
      let parsedStatus: boolean | undefined = undefined
      if (route.query.status === 'true') parsedStatus = true
      else if (route.query.status === 'false') parsedStatus = false

      await adminStore.fetchAdmins(currentPage.value, limit.value, search.value, parsedStatus)
      totalItems.value = totalCount.value
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } }
      toast.add({
        title: 'Error',
        description: err.data?.message || 'Failed to fetch admins',
        color: 'error'
      })
    }
  })
}

const loadAdminDataById = async (id: string) => {
  try {
    return await adminStore.fetchAdminById(id)
  } catch (error: unknown) {
    const err = error as { data?: { message?: string } }
    toast.add({
      title: 'Error',
      description: err.data?.message || 'Failed to fetch admin details',
      color: 'error'
    })
    return null
  }
}

// --- Lifecycle & Watchers ---
watch([currentPage, limit], loadAdminsData)

watch(
  () => route.query.status,
  () => {
    currentPage.value = 1
    loadAdminsData()
  }
)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
  currentPage.value = 1
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(loadAdminsData, 400)
})

loadAdminsData()

const initialValues: AdminPayload = {
  username: '',
  fullName: '',
  password: '',
  role: Role.ADMIN,
  avatar: null,
  status: true
}

const { handleSubmit, isSubmitting, resetForm } = useForm({
  validationSchema: adminSchema,
  initialValues
})

// --- Modal & Action Handlers ---
const handleOpenCreateModal = () => {
  editingAdminId.value = null
  admin.value = null
  resetForm({
    values: initialValues
  })
  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleViewClick = async (adminListItem: AdminItem) => {
  const fetchedAdmin = await loadAdminDataById(adminListItem.id)
  if (!fetchedAdmin) return
  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalView)
}

const handleViewModalClose = () => {
  admin.value = null
  toggleStore.handleClose(TOGGLE_KEYS.toggleModalView)
}

const handleSwitchToEditFromView = async () => {
  if (!admin.value) return
  const fetchedAdmin = admin.value
  handleViewModalClose()

  editingAdminId.value = fetchedAdmin.id

  resetForm({
    values: {
      username: fetchedAdmin.username,
      fullName: fetchedAdmin.fullName,
      password: '',
      role: fetchedAdmin.role,
      avatar: fetchedAdmin.avatar,
      status: fetchedAdmin.status
    }
  })

  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleEditClick = async (adminListItem: AdminItem) => {
  const fetchedAdmin = await loadAdminDataById(adminListItem.id)
  if (!fetchedAdmin) return

  editingAdminId.value = fetchedAdmin.id

  resetForm({
    values: {
      username: fetchedAdmin.username,
      fullName: fetchedAdmin.fullName,
      password: '',
      role: fetchedAdmin.role,
      avatar: fetchedAdmin.avatar,
      status: fetchedAdmin.status
    }
  })

  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleModalClose = () => {
  editingAdminId.value = null
  admin.value = null
  resetForm()
  toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleDeleteClick = (adminItem: AdminItem) => {
  deletingAdmin.value = adminItem
  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalConfirm)
}

const handleDeleteModalClose = () => {
  deletingAdmin.value = null
  toggleStore.handleClose(TOGGLE_KEYS.toggleModalConfirm)
}

// --- API Mutations ---
const handleSave = handleSubmit(async (values) => {
  try {
    if (isEditing.value && editingAdminId.value !== null) {
      const payload: Partial<AdminPayload> = {
        username: values.username,
        fullName: values.fullName,
        role: values.role as Role,
        avatar: values.avatar,
        status: values.status,
        ...(values.password ? { password: values.password } : {})
      }

      await adminStore.updateAdmin(editingAdminId.value, payload)

      toast.add({
        title: 'Success',
        description: 'Successfully updated admin',
        color: 'success'
      })
    } else {
      const payload: AdminPayload = {
        username: values.username,
        fullName: values.fullName,
        password: values.password as string,
        role: values.role as Role,
        avatar: values.avatar
      }
      await adminStore.createAdmin(payload)

      toast.add({
        title: 'Success',
        description: 'Successfully created admin',
        color: 'success'
      })
    }

    handleModalClose()
    loadAdminsData()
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
})

const confirmDelete = async () => {
  if (!deletingAdmin.value) return

  const adminId = deletingAdmin.value.id

  await performWithLoading(LOADING_KEYS.isConfirm, async () => {
    try {
      await adminStore.deleteAdmin(adminId)

      adminsList.value = adminsList.value.filter((item) => item.id !== adminId)
      totalItems.value -= 1

      toast.add({
        title: 'Success',
        description: 'Successfully deleted admin',
        color: 'success'
      })

      handleDeleteModalClose()
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } }
      toast.add({
        title: 'Error',
        description: err.data?.message || 'An unexpected error occurred',
        color: 'error'
      })
    }
  })
}
</script>

<template>
  <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
    <DataTable
      :data="adminsList"
      :columns="adminColumns"
      :loading="isLoading(LOADING_KEYS.isLoadData)"
      empty-message="No admins found"
      @view="handleViewClick"
      @edit="handleEditClick"
      @delete="handleDeleteClick"
    />

    <ModalView
      :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalView)"
      :admin="admin"
      :base-file-url="baseFileUrl"
      @close="handleViewModalClose"
      @edit="handleSwitchToEditFromView"
    />

    <ModalEdit
      :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
      :is-editing="isEditing"
      :is-submitting="isSubmitting"
      :initial-values="initialValues"
      :role-options="roleOptions"
      @save="handleSave"
      @close="handleModalClose"
    />

    <ModalConfirmDelete
      :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
      :loading="isLoading(LOADING_KEYS.isConfirm)"
      :name="deletingAdmin?.fullName || deletingAdmin?.username"
      :page="Page.ADMIN"
      @save="confirmDelete"
      @close="handleDeleteModalClose"
    />
  </div>
</template>
