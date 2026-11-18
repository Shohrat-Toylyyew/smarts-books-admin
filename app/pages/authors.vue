// app/pages/authors.vue
<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import type { AuthorListItem, AuthorPayload, CreateMultipleAuthorsPayload } from '~/types/Author'
import ModalEdit from '~/components/modal/authors/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/authors/ModalView.vue'
import { useAuthorSchema } from '~/composables/schema/useAuthorSchema'
import { useAuthorColumns } from '~/composables/columns/useAuthorColumns'
import { Page } from '~/types/enums/Page'
import DataTable from '~/components/DataTable.vue'
import { useAuthorStore } from '~/stores/data/useAuthorStore'

definePageMeta({
    page: 'Authors'
})
useHead({
    title: 'Authors - SMARTS Books Admin'
})

const baseFileUrl = useRuntimeConfig().public.baseFileUrl
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const authorStore = useAuthorStore()

const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const { authorsList, author, totalCount } = storeToRefs(authorStore)
const { isLoading, LOADING_KEYS, performWithLoading } = usePerformWithLoading()
const { authorSchema } = useAuthorSchema()
const { authorColumns } = useAuthorColumns()

// --- State ---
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

onMounted(() => {
    paginationStore.setPageKey(Page.AUTHOR)
})

// --- Data Fetch Wrappers with Loading & Toast States ---
const loadAuthorsData = async () => {
    await performWithLoading(LOADING_KEYS.isLoadData, async () => {
        try {
            await authorStore.fetchAuthors(currentPage.value, limit.value, search.value)
            totalItems.value = totalCount.value
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } }
            toast.add({
                title: 'Error',
                description: err.data?.message || 'Failed to fetch authors',
                color: 'error'
            })
        }
    })
}

const loadAuthorDataById = async (id: string) => {
    try {
        return await authorStore.fetchAuthorById(id)
    } catch (error: unknown) {
        const err = error as { data?: { message?: string } }
        toast.add({
            title: 'Error',
            description: err.data?.message || 'Failed to fetch author details',
            color: 'error'
        })
        return null
    }
}

// --- Lifecycle & Watchers ---
watch([currentPage, limit], loadAuthorsData)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(loadAuthorsData, 400)
})

loadAuthorsData()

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
    const fetchedAuthor = await loadAuthorDataById(authorListItem.id)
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
    const fetchedAuthor = await loadAuthorDataById(authorListItem.id)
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

            await authorStore.updateAuthor(editingAuthorId.value, payload)

            toast.add({
                title: 'Success',
                description: 'Successfully updated author',
                color: 'success'
            })
        } else {
            const payload: CreateMultipleAuthorsPayload = {
                authors: formattedAuthors
            }
            await authorStore.createMultipleAuthors(payload)

            toast.add({
                title: 'Success',
                description: `Successfully created ${formattedAuthors.length} author(s)`,
                color: 'success'
            })
        }

        handleModalClose()
        loadAuthorsData()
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
    if (!deletingAuthor.value) return

    const authorId = deletingAuthor.value.id

    await performWithLoading(LOADING_KEYS.isConfirm, async () => {
        try {
            await authorStore.deleteAuthor(authorId)

            authorsList.value = authorsList.value.filter((item) => item.id !== authorId)
            totalItems.value -= 1

            toast.add({
                title: 'Success',
                description: 'Successfully deleted author',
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
            :data="authorsList"
            :columns="authorColumns"
            :loading="isLoading(LOADING_KEYS.isLoadData)"
            empty-message="No authors found"
            @view="handleViewClick"
            @edit="handleEditClick"
            @delete="handleDeleteClick"
        />

        <ModalView
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalView)"
            :author="author"
            :base-file-url="baseFileUrl"
            @close="handleViewModalClose"
            @edit="handleSwitchToEditFromView"
        />

        <ModalEdit
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            :is-editing="isEditing"
            :is-submitting="isSubmitting"
            :fields="fields"
            :initial-values="initialValues"
            @save="handleSave"
            @close="handleModalClose"
            @push="push"
            @remove="remove"
        />

        <ModalConfirmDelete
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
            :loading="isLoading(LOADING_KEYS.isConfirm)"
            :name="deletingAuthor?.nameEn"
            :page="Page.AUTHOR"
            @save="confirmDelete"
            @close="handleDeleteModalClose"
        />
    </div>
</template>
