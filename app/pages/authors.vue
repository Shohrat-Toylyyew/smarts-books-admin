<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import type {
    AuthorListItem,
    Author,
    AuthorsResponse,
    AuthorByIdResponse,
    CreateMultipleAuthorsPayload,
    AuthorPayload,
    AuthorsQuery
} from '~/types/Author'
import Modal from '~/components/modal/Modal.vue'
import ModalEdit from '~/components/modal/authors/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/authors/ModalView.vue'

definePageMeta({
    page: 'Authors'
})
useHead({
    title: 'Authors - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const baseFileUrl = useRuntimeConfig().public.baseFileUrl
const token = useCookie('token')
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const { performWithLoading, isLoading, LOADING_KEYS } = usePerformWithLoading()

// --- State ---
const authorsList = ref<AuthorListItem[]>([])
const author = ref<Author | null>(null)
const editingAuthorId = ref<string | null>(null)
const deletingAuthor = ref<AuthorListItem | null>(null)

const isEditing = computed(() => editingAuthorId.value !== null)

// --- Global Header Integration ---
const {
    searchQuery: search,
    searchPlaceholder,
    createButtonText,
    createButtonAction
} = useHeaderState()

searchPlaceholder.value = 'Search authors...'
createButtonText.value = 'Create Authors'
createButtonAction.value = () => handleOpenCreateModal()
// ---------------------------------

onMounted(() => {
    paginationStore.setPageKey('authors')
})

const authorColumns = ref<Column[]>([
    { key: 'authorImage', label: 'Image' },
    { key: 'name', label: 'Name' },
    { key: 'birthYear', label: 'Birth Year' },
    { key: 'deathYear', label: 'Death Year' }
])

// --- Data Fetching ---
const fetchAuthors = async () => {
    await performWithLoading(LOADING_KEYS.isLoadData, async () => {
        const queryParams: AuthorsQuery = {
            page: currentPage.value,
            limit: limit.value,
            ...(search.value ? { search: search.value } : {})
        }

        const response = await $fetch<AuthorsResponse>(`${baseUrl}/admin/authors/get-all-authors`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
        })

        authorsList.value = response.data.authors
        totalItems.value = response.data.totalCount
    })
}

const fetchAuthorById = async (id: string): Promise<Author | null> => {
    try {
        const response = await $fetch<AuthorByIdResponse>(
            `${baseUrl}/admin/authors/get-author-by-id/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )
        author.value = response.data
        return response.data
    } catch (error: any) {
        toast.add({
            title: 'Error',
            description: error.data?.message || 'Failed to fetch author details',
            color: 'error'
        })
        return null
    }
}

// --- Lifecycle & Watchers ---
watch([currentPage, limit], fetchAuthors)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(fetchAuthors, 400)
})

fetchAuthors()

// --- Validation Schema ---
const singleAuthorSchema = {
    nameEn: z.string().min(1, 'English name is required'),
    nameRu: z.string().min(1, 'Russian name is required'),
    nameTr: z.string().min(1, 'Turkish name is required'),
    nameTk: z.string().min(1, 'Turkmen name is required'),
    authorImage: z.string().optional().nullable(),
    aboutAuthorEn: z.string().optional().nullable(),
    aboutAuthorRu: z.string().optional().nullable(),
    aboutAuthorTr: z.string().optional().nullable(),
    aboutAuthorTk: z.string().optional().nullable(),
    birthYear: z.number({ message: 'Birth year must be a number' }),
    deathYear: z.number({ message: 'Death year must be a number' }).optional().nullable()
}

const authorSchema = toTypedSchema(
    z.object({
        authors: z.array(z.object(singleAuthorSchema)).min(1, 'At least one author is required')
    })
)

const initialValues: AuthorPayload = {
    nameEn: '',
    nameRu: '',
    nameTr: '',
    nameTk: '',
    authorImage: null,
    aboutAuthorEn: null,
    aboutAuthorRu: null,
    aboutAuthorTr: null,
    aboutAuthorTk: null,
    birthYear: new Date().getFullYear(),
    deathYear: null
}

const { handleSubmit, isSubmitting, resetForm } = useForm({
    validationSchema: authorSchema,
    initialValues: {
        authors: [initialValues]
    }
})

const { fields, push, remove } = useFieldArray('authors')

// --- Modal & Action Handlers ---
const handleOpenCreateModal = () => {
    editingAuthorId.value = null
    author.value = null
    resetForm({
        values: {
            authors: [initialValues]
        }
    })
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleViewClick = async (authorListItem: AuthorListItem) => {
    const fetchedAuthor = await fetchAuthorById(authorListItem.id)
    if (!fetchedAuthor) return
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalView)
}

const handleViewModalClose = () => {
    author.value = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalView)
}

const handleSwitchToEditFromView = async () => {
    if (!author.value) return
    const fetchedAuthor = author.value
    handleViewModalClose()

    editingAuthorId.value = fetchedAuthor.id

    resetForm({
        values: {
            authors: [
                {
                    nameEn: fetchedAuthor.nameEn,
                    nameRu: fetchedAuthor.nameRu,
                    nameTr: fetchedAuthor.nameTr,
                    nameTk: fetchedAuthor.nameTk,
                    authorImage: fetchedAuthor.authorImage,
                    aboutAuthorEn: fetchedAuthor.aboutAuthorEn,
                    aboutAuthorRu: fetchedAuthor.aboutAuthorRu,
                    aboutAuthorTr: fetchedAuthor.aboutAuthorTr,
                    aboutAuthorTk: fetchedAuthor.aboutAuthorTk,
                    birthYear: fetchedAuthor.birthYear,
                    deathYear: fetchedAuthor.deathYear ?? null
                }
            ]
        }
    })

    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleEditClick = async (authorListItem: AuthorListItem) => {
    const fetchedAuthor = await fetchAuthorById(authorListItem.id)
    if (!fetchedAuthor) return

    editingAuthorId.value = fetchedAuthor.id

    resetForm({
        values: {
            authors: [
                {
                    nameEn: fetchedAuthor.nameEn,
                    nameRu: fetchedAuthor.nameRu,
                    nameTr: fetchedAuthor.nameTr,
                    nameTk: fetchedAuthor.nameTk,
                    authorImage: fetchedAuthor.authorImage,
                    aboutAuthorEn: fetchedAuthor.aboutAuthorEn,
                    aboutAuthorRu: fetchedAuthor.aboutAuthorRu,
                    aboutAuthorTr: fetchedAuthor.aboutAuthorTr,
                    aboutAuthorTk: fetchedAuthor.aboutAuthorTk,
                    birthYear: fetchedAuthor.birthYear,
                    deathYear: fetchedAuthor.deathYear ?? null
                }
            ]
        }
    })

    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleModalClose = () => {
    editingAuthorId.value = null
    author.value = null
    resetForm()
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleDeleteClick = (authorItem: AuthorListItem) => {
    deletingAuthor.value = authorItem
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalConfirm)
}

const handleDeleteModalClose = () => {
    deletingAuthor.value = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalConfirm)
}

// --- API Mutations ---
const handleSave = handleSubmit(async (values) => {
    try {
        const formattedAuthors = values.authors.map((item) => ({
            ...item,
            deathYear: item.deathYear ? Number(item.deathYear) : undefined
        }))

        if (isEditing.value && editingAuthorId.value !== null) {
            const payload: AuthorPayload = formattedAuthors[0] ?? initialValues

            await $fetch(`${baseUrl}/admin/authors/update-author/${editingAuthorId.value}`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                body: payload
            })

            toast.add({
                title: 'Success',
                description: 'Successfully updated author',
                color: 'success'
            })
        } else {
            const payload: CreateMultipleAuthorsPayload = {
                authors: formattedAuthors
            }

            await $fetch(`${baseUrl}/admin/authors/create-multiple-authors`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                body: payload
            })

            toast.add({
                title: 'Success',
                description: `Successfully created ${formattedAuthors.length} author(s)`,
                color: 'success'
            })
        }

        handleModalClose()
        fetchAuthors()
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

const confirmDelete = async () => {
    if (!deletingAuthor.value) return

    await performWithLoading(LOADING_KEYS.isConfirm, async () => {
        try {
            await $fetch(`${baseUrl}/admin/authors/delete-author/${deletingAuthor.value?.id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            })

            authorsList.value = authorsList.value?.filter(
                (item) => item.id !== deletingAuthor.value?.id
            )
            totalItems.value -= 1

            toast.add({
                title: 'Success',
                description: 'Successfully deleted author',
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
            :data="authorsList"
            :columns="authorColumns"
            :loading="isLoading(LOADING_KEYS.isLoadData)"
            emptyMessage="No authors found"
            @view="handleViewClick"
            @edit="handleEditClick"
            @delete="handleDeleteClick"
        />

        <!-- View Modal -->
        <ModalView
            :isOpen="toggleStore.isOpen(TOGGLE_KEYS.toggleModalView)"
            :author="author"
            :baseFileUrl="baseFileUrl"
            @close="handleViewModalClose"
            @edit="handleSwitchToEditFromView"
        />

        <!-- Add/Edit Modal -->
        <ModalEdit
            :isOpen="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            :isEditing="isEditing"
            :isSubmitting="isSubmitting"
            :fields="fields"
            :initialValues="initialValues"
            @save="handleSave"
            @close="handleModalClose"
            @push="push"
            @remove="remove"
        />

        <!-- Delete Confirmation Modal -->
        <ModalConfirmDelete
            :isOpen="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
            :loading="isLoading(LOADING_KEYS.isConfirm)"
            :authorName="deletingAuthor?.nameEn"
            @save="confirmDelete"
            @close="handleDeleteModalClose"
        />
    </div>
</template>
