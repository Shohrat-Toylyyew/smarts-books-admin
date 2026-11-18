// app/pages/genres.vue
<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import type { GenreItem, GenrePayload, CreateMultipleGenresPayload } from '~/types/Genre'
import ModalEdit from '~/components/modal/genres/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/genres/ModalView.vue'
import { useGenreSchema } from '~/composables/schema/useGenreSchema'
import { useGenreColumns } from '~/composables/columns/useGenreColumns'
import { Page } from '~/types/enums/Page'
import DataTable from '~/components/DataTable.vue'
import { useGenreStore } from '~/stores/data/useGenreStore'

definePageMeta({
    page: 'Genres'
})
useHead({
    title: 'Genres - SMARTS Books Admin'
})

const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const genreStore = useGenreStore()

const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const { genresList, genre, totalCount } = storeToRefs(genreStore)
const { isLoading, LOADING_KEYS, performWithLoading } = usePerformWithLoading()
const { genreSchema } = useGenreSchema()
const { genreColumns } = useGenreColumns()

// --- State ---
const editingGenreId = ref<number | null>(null)
const deletingGenre = ref<GenreItem | null>(null)

const isEditing = computed(() => editingGenreId.value !== null)

// --- Global Header Integration ---
const {
    searchQuery: search,
    searchPlaceholder,
    createButtonText,
    createButtonAction
} = useHeaderState()

searchPlaceholder.value = 'Search genres...'
createButtonText.value = 'Create Genres'
createButtonAction.value = () => handleOpenCreateModal()
// ---------------------------------

onMounted(() => {
    paginationStore.setPageKey(Page.GENRE)
})

// --- Data Fetch Wrappers with Loading & Toast States ---
const loadGenresData = async () => {
    await performWithLoading(LOADING_KEYS.isLoadData, async () => {
        try {
            await genreStore.fetchGenres(currentPage.value, limit.value, search.value)
            totalItems.value = totalCount.value
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } }
            toast.add({
                title: 'Error',
                description: err.data?.message || 'Failed to fetch genres',
                color: 'error'
            })
        }
    })
}

const loadGenreDataById = async (id: number) => {
    try {
        return await genreStore.fetchGenreById(id)
    } catch (error: unknown) {
        const err = error as { data?: { message?: string } }
        toast.add({
            title: 'Error',
            description: err.data?.message || 'Failed to fetch genre details',
            color: 'error'
        })
        return null
    }
}

// --- Lifecycle & Watchers ---
watch([currentPage, limit], loadGenresData)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(loadGenresData, 400)
})

loadGenresData()

const initialValues: GenrePayload = {
    nameEn: '',
    nameRu: '',
    nameTr: '',
    nameTk: ''
}

const { handleSubmit, isSubmitting, resetForm } = useForm({
    validationSchema: genreSchema,
    initialValues: {
        genres: [initialValues]
    }
})

const { fields, push, remove } = useFieldArray('genres')

// --- Modal & Action Handlers ---
const handleOpenCreateModal = () => {
    editingGenreId.value = null
    genre.value = null
    resetForm({
        values: {
            genres: [initialValues]
        }
    })
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleViewClick = async (genreItem: GenreItem) => {
    const fetchedGenre = await loadGenreDataById(genreItem.id)
    if (!fetchedGenre) return
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalView)
}

const handleViewModalClose = () => {
    genre.value = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalView)
}

const handleSwitchToEditFromView = async () => {
    if (!genre.value) return
    const fetchedGenre = genre.value
    handleViewModalClose()

    editingGenreId.value = fetchedGenre.id

    resetForm({
        values: {
            genres: [
                {
                    nameEn: fetchedGenre.nameEn,
                    nameRu: fetchedGenre.nameRu,
                    nameTr: fetchedGenre.nameTr,
                    nameTk: fetchedGenre.nameTk
                }
            ]
        }
    })

    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleEditClick = async (genreItem: GenreItem) => {
    const fetchedGenre = await loadGenreDataById(genreItem.id)
    if (!fetchedGenre) return

    editingGenreId.value = fetchedGenre.id

    resetForm({
        values: {
            genres: [
                {
                    nameEn: fetchedGenre.nameEn,
                    nameRu: fetchedGenre.nameRu,
                    nameTr: fetchedGenre.nameTr,
                    nameTk: fetchedGenre.nameTk
                }
            ]
        }
    })

    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleModalClose = () => {
    editingGenreId.value = null
    genre.value = null
    resetForm()
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleDeleteClick = (genreItem: GenreItem) => {
    deletingGenre.value = genreItem
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalConfirm)
}

const handleDeleteModalClose = () => {
    deletingGenre.value = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalConfirm)
}

// --- API Mutations ---
const handleSave = handleSubmit(async (values) => {
    try {
        if (isEditing.value && editingGenreId.value !== null) {
            const payload: GenrePayload = values.genres[0] ?? initialValues
            await genreStore.updateGenre(editingGenreId.value, payload)

            toast.add({
                title: 'Success',
                description: 'Successfully updated genre',
                color: 'success'
            })
        } else {
            const payload: CreateMultipleGenresPayload = {
                genres: values.genres
            }
            await genreStore.createMultipleGenres(payload)

            toast.add({
                title: 'Success',
                description: `Successfully created ${values.genres.length} genre(s)`,
                color: 'success'
            })
        }

        handleModalClose()
        loadGenresData()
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
    if (!deletingGenre.value) return

    const genreId = deletingGenre.value.id

    await performWithLoading(LOADING_KEYS.isConfirm, async () => {
        try {
            await genreStore.deleteGenreApi(genreId)

            genresList.value = genresList.value.filter((item) => item.id !== genreId)
            totalItems.value -= 1

            toast.add({
                title: 'Success',
                description: 'Successfully deleted genre',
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
            :data="genresList"
            :columns="genreColumns"
            :loading="isLoading(LOADING_KEYS.isLoadData)"
            empty-message="No genres found"
            @view="handleViewClick"
            @edit="handleEditClick"
            @delete="handleDeleteClick"
        />

        <!-- View Modal -->
        <ModalView
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalView)"
            :genre="genre"
            @close="handleViewModalClose"
            @edit="handleSwitchToEditFromView"
        />

        <!-- Add/Edit Modal -->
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

        <!-- Delete Confirmation Modal -->
        <ModalConfirmDelete
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
            :loading="isLoading(LOADING_KEYS.isConfirm)"
            :name="deletingGenre?.nameEn"
            :page="Page.GENRE"
            @save="confirmDelete"
            @close="handleDeleteModalClose"
        />
    </div>
</template>
