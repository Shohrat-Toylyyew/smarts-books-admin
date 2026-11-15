<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import type {
    GenreItem,
    GenresResponse,
    GenreByIdResponse,
    CreateMultipleGenresPayload,
    GenrePayload,
    GenresQuery
} from '~/types/Genre'
import ModalEdit from '~/components/modal/genres/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/genres/ModalView.vue'
import { useGenreSchema } from '~/composables/schema/useGenreSchema'
import { useGenreColumns } from '~/composables/columns/useGenreColumns'
import { Page } from '~/types/enums/Page'

definePageMeta({
    page: 'Genres'
})
useHead({
    title: 'Genres - SMARTS Books Admin'
})

const baseUrl = useRuntimeConfig().public.baseApiUrl
const token = useCookie('token')
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const { performWithLoading, isLoading, LOADING_KEYS } = usePerformWithLoading()
const { genreSchema } = useGenreSchema()
const { genreColumns } = useGenreColumns()

// --- State ---
const genresList = ref<GenreItem[]>([])
const genre = ref<GenreItem | null>(null)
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

// --- Data Fetching ---
const fetchGenres = async () => {
    await performWithLoading(LOADING_KEYS.isLoadData, async () => {
        const queryParams: GenresQuery = {
            page: currentPage.value,
            limit: limit.value,
            ...(search.value ? { search: search.value } : {})
        }

        const response = await $fetch<GenresResponse>(`${baseUrl}/admin/genres/get-all-genres`, {
            headers: {
                Authorization: `Bearer ${token.value}`
            },
            query: queryParams
        })

        genresList.value = response.data.genres
        totalItems.value = response.data.totalCount
    })
}

const fetchGenreById = async (id: number): Promise<GenreItem | null> => {
    try {
        const response = await $fetch<GenreByIdResponse>(
            `${baseUrl}/admin/genres/get-genre-by-id/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            }
        )
        genre.value = response.data
        return response.data
    } catch (error: any) {
        toast.add({
            title: 'Error',
            description: error.data?.message || 'Failed to fetch genre details',
            color: 'error'
        })
        return null
    }
}

// --- Lifecycle & Watchers ---
watch([currentPage, limit], fetchGenres)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(fetchGenres, 400)
})

fetchGenres()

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
    const fetchedGenre = await fetchGenreById(genreItem.id)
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
    const fetchedGenre = await fetchGenreById(genreItem.id)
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

            await $fetch(`${baseUrl}/admin/genres/update-genre/${editingGenreId.value}`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                body: payload
            })

            toast.add({
                title: 'Success',
                description: 'Successfully updated genre',
                color: 'success'
            })
        } else {
            const payload: CreateMultipleGenresPayload = {
                genres: values.genres
            }

            await $fetch(`${baseUrl}/admin/genres/create-multiple-genres`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                body: payload
            })

            toast.add({
                title: 'Success',
                description: `Successfully created ${values.genres.length} genre(s)`,
                color: 'success'
            })
        }

        handleModalClose()
        fetchGenres()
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
    if (!deletingGenre.value) return

    await performWithLoading(LOADING_KEYS.isConfirm, async () => {
        try {
            await $fetch(`${baseUrl}/admin/genres/delete-genre/${deletingGenre.value?.id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token.value}`
                }
            })

            genresList.value = genresList.value?.filter(
                (item) => item.id !== deletingGenre.value?.id
            )
            totalItems.value -= 1

            toast.add({
                title: 'Success',
                description: 'Successfully deleted genre',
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
