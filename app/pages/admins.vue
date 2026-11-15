<script lang="ts" setup>
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import InputField from '~/UI/InputField.vue'
import CheckboxField from '~/UI/CheckboxField.vue'
import DropdownField from '~/UI/DropdownField.vue'
import Modal from '~/components/modal/Modal.vue'
import type { AdminItem, AdminsResponse, AdminsQuery, AdminPayload } from '~/types/Admin'
import type { Role } from '~/types/enums/Role'
import ImageUpload from '~/UI/ImageUpload.vue'
import { Page } from '~/types/enums/Page'

// --- Page Meta & Head ---
definePageMeta({ page: 'Admins' })
useHead({ title: 'Admins - SMARTS Books Admin' })

// --- Composables & Stores ---
const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const route = useRoute()
const toast = useToast()
const toggleStore = useToggleStore()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const { roleOptions, rolesRaw } = useEnums()
const { performWithLoading, isLoading, LOADING_KEYS } = usePerformWithLoading()

const {
    searchQuery: search,
    searchPlaceholder,
    createButtonText,
    createButtonAction
} = useHeaderState()

searchPlaceholder.value = 'Search admins...'
createButtonText.value = 'Create Admin'
createButtonAction.value = () => handleOpenCreateModal()

// --- State ---
const admins = ref<AdminItem[]>([])
const editingAdminId = ref<string | null>(null)
const deletingAdmin = ref<AdminItem | null>(null)

const isEditing = computed(() => editingAdminId.value !== null)

const adminColumns = ref<Column[]>([
    { key: 'avatar', label: 'Avatar' },
    { key: 'username', label: 'Username' },
    { key: 'fullName', label: 'Full Name' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status', trueText: 'Accepted', falseText: 'Blocked' }
])

// --- Validation Schema ---
const adminSchema = computed(() =>
    toTypedSchema(
        z.object({
            username: z.string().min(1, 'Username is required'),
            fullName: z.string().min(1, 'Full name is required'),
            password: isEditing.value
                ? z.string().optional()
                : z.string().min(8, 'Password must be at least 8 characters'),
            role: z.enum(rolesRaw as [string, ...string[]], {
                message: 'Please select a valid role'
            }),
            avatar: z.string().optional().nullable(),
            status: z.boolean().optional()
        })
    )
)

const initialValues = {
    username: '',
    fullName: '',
    password: '',
    role: '',
    avatar: '',
    status: true
}

const { handleSubmit, isSubmitting, setValues, resetForm } = useForm({
    validationSchema: adminSchema,
    initialValues: initialValues
})

const handleOpenCreateModal = () => {
    editingAdminId.value = null
    resetForm({
        values: initialValues
    })
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

// --- Data Fetching ---
const fetchAdmins = async () => {
    await performWithLoading(LOADING_KEYS.isLoadData, async () => {
        let parsedStatus: boolean | undefined = undefined
        if (route.query.status === 'true') parsedStatus = true
        else if (route.query.status === 'false') parsedStatus = false

        const queryParams: AdminsQuery = {
            page: currentPage.value,
            limit: limit.value,
            ...(search.value ? { search: search.value } : {}),
            ...(parsedStatus !== undefined ? { status: parsedStatus } : {})
        }

        const response = await $fetch<AdminsResponse>(`${baseUrl}/admin/admins/get-all-admins`, {
            headers: { Authorization: `Bearer ${token.value}` },
            query: queryParams
        })

        admins.value = response.data.admins
        totalItems.value = response.data.totalCount
    })
}

// --- Lifecycle & Watchers ---
onMounted(() => {
    paginationStore.setPageKey(Page.ADMIN)
})

watch([currentPage, limit], fetchAdmins)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(fetchAdmins, 400)
})

fetchAdmins()

// --- Modal & Action Handlers ---
const handleEditClick = (admin: AdminItem) => {
    editingAdminId.value = admin.id
    setValues({
        username: admin.username,
        fullName: admin.fullName,
        password: '',
        role: admin.role,
        avatar: admin.avatar,
        status: admin.status
    })
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleModalClose = () => {
    editingAdminId.value = null
    resetForm()
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleDeleteClick = (admin: AdminItem) => {
    deletingAdmin.value = admin
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalConfirm)
}

const handleDeleteModalClose = () => {
    deletingAdmin.value = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalConfirm)
}

// --- API Mutations ---
const handleSave = handleSubmit(async (values) => {
    try {
        const payload: Partial<AdminPayload> = {
            username: values.username,
            fullName: values.fullName,
            role: values.role as Role,
            avatar: values.avatar,
            ...(values.password ? { password: values.password } : {})
        }

        if (isEditing.value) {
            payload.status = values.status
            await $fetch(`${baseUrl}/admin/admins/update-admin/${editingAdminId.value}`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token.value}` },
                body: payload
            })
            toast.add({
                title: 'Success',
                description: 'Successfully updated admin',
                color: 'success'
            })
        } else {
            await $fetch(`${baseUrl}/admin/admins/create-admin`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token.value}` },
                body: payload
            })
            toast.add({
                title: 'Success',
                description: 'Successfully created admin',
                color: 'success'
            })
        }

        handleModalClose()
        fetchAdmins()
    } catch (error: any) {
        toast.add({
            title: 'Error',
            description: error.data?.message || 'An unexpected error occurred',
            color: 'error'
        })
    }
})

const confirmDelete = async () => {
    if (!deletingAdmin.value) return

    await performWithLoading(LOADING_KEYS.isConfirm, async () => {
        try {
            await $fetch(`${baseUrl}/admin/admins/delete-admin/${deletingAdmin.value?.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token.value}` }
            })

            admins.value = admins.value?.filter((item) => item.id !== deletingAdmin.value?.id)
            totalItems.value -= 1

            toast.add({
                title: 'Success',
                description: 'Successfully deleted admin user',
                color: 'success'
            })

            handleDeleteModalClose()
        } catch (error: any) {
            toast.add({
                title: 'Error',
                description: error.data?.message || 'An unexpected error occurred',
                color: 'error'
            })
        }
    })
}
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        <DataTable
            :data="admins"
            :columns="adminColumns"
            :loading="isLoading(LOADING_KEYS.isLoadData)"
            empty-message="No admins found"
            @edit="handleEditClick"
            @delete="handleDeleteClick"
        />

        <!-- Add/Edit Modal -->
        <Modal
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            :title="isEditing ? 'Edit Admin' : 'Create Admin'"
            :loading="isSubmitting"
            @save="handleSave"
            @close="handleModalClose"
        >
            <form class="space-y-3" @submit.prevent="handleSave">
                <InputField
                    id="username"
                    name="username"
                    placeholder="Enter username"
                    label="Username"
                />

                <InputField
                    id="fullName"
                    name="fullName"
                    placeholder="Enter full name"
                    label="Full Name"
                />

                <InputField
                    id="password"
                    name="password"
                    type="password"
                    :placeholder="
                        isEditing ? 'Leave blank to keep current password' : 'Enter password'
                    "
                    label="Password"
                />

                <DropdownField
                    id="role"
                    name="role"
                    label="Role"
                    placeholder="Select a role"
                    :options="roleOptions"
                />

                <ImageUpload id="avatar" name="avatar" label="Avatar Image" category="admin" />

                <CheckboxField v-if="isEditing" id="status" name="status" label="Active Status" />
            </form>
        </Modal>

        <!-- Delete Confirmation Modal -->
        <Modal
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
            title="Are you sure you want to delete?"
            :loading="isLoading(LOADING_KEYS.isConfirm)"
            save-text="Delete"
            cancel-text="Cancel"
            @save="confirmDelete"
            @close="handleDeleteModalClose"
        >
            <p class="text-gray-600 text-sm">
                This action cannot be undone. This will permanently delete admin user
                <span class="font-semibold text-gray-900">
                    {{ deletingAdmin?.fullName || deletingAdmin?.username }} </span
                >.
            </p>
        </Modal>
    </div>
</template>
