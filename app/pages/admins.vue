<script lang="ts" setup>
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import InputField from '~/UI/InputField.vue'
import type { AdminItem, AdminsResponse, AdminsQuery, AdminPayload } from '~/types/Admin'
import { Role } from '~/types/enums/Role'
import CheckboxField from '~/UI/CheckboxField.vue'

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

const editingAdminId = ref<string | null>(null)
const isEditing = computed(() => editingAdminId.value !== null)

onMounted(() => {
    paginationStore.setPageKey('admins')
})

const adminColumns = ref<Column[]>([
    { key: 'avatar', label: 'Avatar' },
    { key: 'username', label: 'Username' },
    { key: 'fullName', label: 'Full Name' },
    { key: 'role', label: 'Role' },
    {
        key: 'status',
        label: 'Status',
        trueText: 'Accepted',
        falseText: 'Blocked'
    }
])

const fetchAdmins = async () => {
    loading.value = true
    try {
        let parsedStatus: boolean | undefined = undefined
        if (route.query.status === 'true') {
            parsedStatus = true
        } else if (route.query.status === 'false') {
            parsedStatus = false
        }

        const queryParams: AdminsQuery = {
            page: currentPage.value,
            limit: limit.value,
            ...(search.value ? { search: search.value } : {}),
            ...(parsedStatus !== undefined ? { status: parsedStatus } : {})
        }

        const response = await $fetch<AdminsResponse>(`${baseUrl}/admin/admins/get-all-admins`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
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

const adminSchema = computed(() =>
    toTypedSchema(
        z.object({
            username: z.string().min(1, 'Username is required'),
            fullName: z.string().min(1, 'Full name is required'),
            password: isEditing.value
                ? z.string().optional()
                : z.string().min(8, 'Password must be at least 8 characters'),
            role: z.enum(Object.values(Role) as [string, ...string[]], {
                message: 'Please select a valid role'
            }),
            avatar: z.string().optional().nullable(),
            status: z.boolean().optional()
        })
    )
)

const { handleSubmit, isSubmitting, setValues, resetForm } = useForm({
    validationSchema: adminSchema,
    initialValues: {
        username: '',
        fullName: '',
        password: '',
        role: Role.ADMIN,
        avatar: '',
        status: true
    }
})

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

const handleSave = handleSubmit(async (values) => {
    try {
        const payload: Partial<AdminPayload> = {
            username: values.username,
            fullName: values.fullName,
            role: values.role as Role,
            avatar: values.avatar
        }

        if (values.password) {
            payload.password = values.password
        }

        if (isEditing.value) {
            payload.status = values.status

            await $fetch(`${baseUrl}/admin/admins/update-admin/${editingAdminId.value}`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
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
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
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
        let errorMessage = 'An unexpected error occurred'

        if (error.data?.message) {
            errorMessage = error.data.message
        }

        toast.add({
            title: 'Error',
            description: errorMessage,
            color: 'error'
        })
    }
})
</script>

<template>
    <DataTable
        :data="admins"
        :columns="adminColumns"
        :loading="loading"
        emptyMessage="No admins found"
        @edit="handleEditClick"
    />

    <Modal
        :isOpen="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
        :title="isEditing ? 'Edit Admin' : 'Create Admin'"
        :loading="isSubmitting"
        @save="handleSave"
        @close="handleModalClose"
    >
        <form @submit.prevent="handleSave" class="space-y-3">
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
                :placeholder="isEditing ? 'Leave blank to keep current password' : 'Enter password'"
                label="Password"
            />

            <InputField
                id="role"
                name="role"
                placeholder="Enter role (ADMIN, SUPERADMIN, MODERATOR)"
                label="Role"
            />

            <InputField
                id="avatar"
                name="avatar"
                placeholder="Enter avatar image URL"
                label="Avatar URL"
            />

            <CheckboxField v-if="isEditing" id="status" name="status" label="Active Status" />
        </form>
    </Modal>
</template>

<style scoped></style>
