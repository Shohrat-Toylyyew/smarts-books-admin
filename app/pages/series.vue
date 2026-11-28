// app/pages/series.vue
<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import type { SerieItem, SeriePayload, CreateMultipleSeriesPayload } from '~/types/Serie'
import ModalEdit from '~/components/modal/series/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/series/ModalView.vue'
import { useSerieSchema } from '~/composables/schema/useSerieSchema'
import { useSerieColumns } from '~/composables/columns/useSerieColumns'
import { Page } from '~/types/enums/Page'
import DataTable from '~/components/DataTable.vue'
import { useSerieStore } from '~/stores/data/useSerieStore'
import { useAuthorStore } from '~/stores/data/useAuthorStore'

definePageMeta({
    page: 'Series'
})
useHead({
    title: 'Series - SMARTS Books Admin'
})

const baseFileUrl = useRuntimeConfig().public.baseFileUrl
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const serieStore = useSerieStore()
const authorStore = useAuthorStore()

const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const { seriesList, serie, totalCount } = storeToRefs(serieStore)
const { authorsList } = storeToRefs(authorStore)
const { isLoading, LOADING_KEYS, performWithLoading } = usePerformWithLoading()
const { serieSchema } = useSerieSchema()
const { serieColumns } = useSerieColumns()

// --- State ---
const editingSerieId = ref<string | null>(null)
const deletingSerie = ref<SerieItem | null>(null)

const isEditing = computed(() => editingSerieId.value !== null)

// --- Author Options for Dropdown ---
const authorOptions = computed(() =>
    authorsList.value.map((a) => ({
        label: a.nameEn,
        value: a.id
    }))
)

// --- Global Header Integration ---
const {
    searchQuery: search,
    searchPlaceholder,
    createButtonText,
    createButtonAction
} = useHeaderState()

searchPlaceholder.value = 'Search series...'
createButtonText.value = 'Create Series'
createButtonAction.value = () => handleOpenCreateModal()

onMounted(async () => {
    paginationStore.setPageKey(Page.SERIE)
    // Fetch authors list for dropdown selection
    await authorStore.fetchAuthors(1, 100)
})

// --- Data Fetch Wrappers ---
const loadSeriesData = async () => {
    await performWithLoading(LOADING_KEYS.isLoadData, async () => {
        try {
            await serieStore.fetchSeries(currentPage.value, limit.value, search.value)
            totalItems.value = totalCount.value
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } }
            toast.add({
                title: 'Error',
                description: err.data?.message || 'Failed to fetch series',
                color: 'error'
            })
        }
    })
}

const formattedSeriesList = computed<SerieItem[]>(() => {
    return seriesList.value.map((serie: SerieItem) => {
        const author = authorsList.value.find((a) => a.id === serie.authorId)

        return {
            ...serie,
            authorId: author?.nameEn ?? ''
        }
    })
})

const loadSerieDataById = async (id: string) => {
    try {
        const fetchedSerie = await serieStore.fetchSerieById(id)
        if (fetchedSerie?.authorId) {
            await authorStore.fetchAuthorById(fetchedSerie.authorId)
        }
        return fetchedSerie
    } catch (error: unknown) {
        const err = error as { data?: { message?: string } }
        toast.add({
            title: 'Error',
            description: err.data?.message || 'Failed to fetch series details',
            color: 'error'
        })
        return null
    }
}

// --- Lifecycle & Watchers ---
watch([currentPage, limit], loadSeriesData)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(loadSeriesData, 400)
})

loadSeriesData()

const initialValues: SeriePayload = {
    nameEn: '',
    nameRu: '',
    nameTr: '',
    nameTk: '',
    aboutSerieEn: null,
    aboutSerieRu: null,
    aboutSerieTr: null,
    aboutSerieTk: null,
    startYear: new Date().getFullYear(),
    endYear: new Date().getFullYear(),
    authorId: ''
}

const { handleSubmit, isSubmitting, resetForm } = useForm({
    validationSchema: serieSchema,
    initialValues: {
        series: [initialValues]
    }
})

const { fields, push, remove } = useFieldArray('series')

// --- Modal & Action Handlers ---
const handleOpenCreateModal = () => {
    editingSerieId.value = null
    serie.value = null
    authorStore.author = null
    resetForm({
        values: {
            series: [initialValues]
        }
    })
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleViewClick = async (serieItem: SerieItem) => {
    const fetchedSerie = await loadSerieDataById(serieItem.id)
    if (!fetchedSerie) return
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalView)
}

const handleViewModalClose = () => {
    serie.value = null
    authorStore.author = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalView)
}

const handleSwitchToEditFromView = async () => {
    if (!serie.value) return
    const fetchedSerie = serie.value
    handleViewModalClose()

    editingSerieId.value = fetchedSerie.id

    resetForm({
        values: {
            series: [
                {
                    nameEn: fetchedSerie.nameEn,
                    nameRu: fetchedSerie.nameRu,
                    nameTr: fetchedSerie.nameTr,
                    nameTk: fetchedSerie.nameTk,
                    aboutSerieEn: fetchedSerie.aboutSerieEn,
                    aboutSerieRu: fetchedSerie.aboutSerieRu,
                    aboutSerieTr: fetchedSerie.aboutSerieTr,
                    aboutSerieTk: fetchedSerie.aboutSerieTk,
                    startYear: fetchedSerie.startYear,
                    endYear: fetchedSerie.endYear,
                    authorId: fetchedSerie.authorId
                }
            ]
        }
    })

    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleEditClick = async (serieItem: SerieItem) => {
    const fetchedSerie = await loadSerieDataById(serieItem.id)
    if (!fetchedSerie) return

    editingSerieId.value = fetchedSerie.id

    resetForm({
        values: {
            series: [
                {
                    nameEn: fetchedSerie.nameEn,
                    nameRu: fetchedSerie.nameRu,
                    nameTr: fetchedSerie.nameTr,
                    nameTk: fetchedSerie.nameTk,
                    aboutSerieEn: fetchedSerie.aboutSerieEn,
                    aboutSerieRu: fetchedSerie.aboutSerieRu,
                    aboutSerieTr: fetchedSerie.aboutSerieTr,
                    aboutSerieTk: fetchedSerie.aboutSerieTk,
                    startYear: fetchedSerie.startYear,
                    endYear: fetchedSerie.endYear,
                    authorId: fetchedSerie.authorId
                }
            ]
        }
    })

    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleModalClose = () => {
    editingSerieId.value = null
    serie.value = null
    authorStore.author = null
    resetForm()
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleDeleteClick = (serieItem: SerieItem) => {
    deletingSerie.value = serieItem
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalConfirm)
}

const handleDeleteModalClose = () => {
    deletingSerie.value = null
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalConfirm)
}

// --- API Mutations ---
const handleSave = handleSubmit(async (values) => {
    try {
        if (isEditing.value && editingSerieId.value !== null) {
            const payload: SeriePayload = values.series[0] ?? initialValues
            await serieStore.updateSerie(editingSerieId.value, payload)

            toast.add({
                title: 'Success',
                description: 'Successfully updated series',
                color: 'success'
            })
        } else {
            const payload: CreateMultipleSeriesPayload = {
                series: values.series
            }
            await serieStore.createMultipleSeries(payload)

            toast.add({
                title: 'Success',
                description: `Successfully created ${values.series.length} series`,
                color: 'success'
            })
        }

        handleModalClose()
        loadSeriesData()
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
    if (!deletingSerie.value) return

    const serieId = deletingSerie.value.id

    await performWithLoading(LOADING_KEYS.isConfirm, async () => {
        try {
            await serieStore.deleteSerieApi(serieId)

            seriesList.value = seriesList.value.filter((item) => item.id !== serieId)
            totalItems.value -= 1

            toast.add({
                title: 'Success',
                description: 'Successfully deleted series',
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
            :data="formattedSeriesList"
            :columns="serieColumns"
            :loading="isLoading(LOADING_KEYS.isLoadData)"
            empty-message="No series found"
            @view="handleViewClick"
            @edit="handleEditClick"
            @delete="handleDeleteClick"
        />

        <!-- View Modal -->
        <ModalView
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalView)"
            :serie="serie"
            :author="authorStore.author"
            :base-file-url="baseFileUrl"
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
            :author-options="authorOptions"
            @save="handleSave"
            @close="handleModalClose"
            @push="push"
            @remove="remove"
        />

        <!-- Delete Confirmation Modal -->
        <ModalConfirmDelete
            :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
            :loading="isLoading(LOADING_KEYS.isConfirm)"
            :name="deletingSerie?.nameEn"
            :page="Page.SERIE"
            @save="confirmDelete"
            @close="handleDeleteModalClose"
        />
    </div>
</template>
