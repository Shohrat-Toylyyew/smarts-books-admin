<script lang="ts" setup>
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import InputField from '~/UI/InputField.vue'
import type { GenreItem, GenresResponse } from '~/types/Genre'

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

const genres = ref<GenreItem[]>()
const loading = ref(false)
const search = ref('')
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)

const editingGenreId = ref<number | null>(null)
const isEditing = computed(() => editingGenreId.value !== null)

onMounted(() => {
    paginationStore.setPageKey('genres')
})

const genreColumns = ref<Column[]>([
    { key: 'nameEn', label: 'Name' },
    { key: 'nameRu', label: 'Name Ru' },
    { key: 'nameTr', label: 'Name Tr' },
    { key: 'nameTk', label: 'Name Tk' }
])

const fetchGenres = async () => {
    loading.value = true

    try {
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

        genres.value = response.data.genres
        totalItems.value = response.data.totalCount
    } finally {
        loading.value = false
    }
}

watch([currentPage, limit], () => {
    fetchGenres()
})

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
    currentPage.value = 1

    if (searchTimeout) clearTimeout(searchTimeout)

    searchTimeout = setTimeout(() => {
        fetchGenres()
    }, 400)
})

fetchGenres()

const genreSchema = toTypedSchema(
    z.object({
        nameEn: z.string().min(1, 'Name En is required'),
        nameRu: z.string().min(1, 'Name Ru is required'),
        nameTr: z.string().min(1, 'Name Tr is required'),
        nameTk: z.string().min(1, 'Name Tk is required')
    })
)

const { handleSubmit, isSubmitting, setValues, resetForm } = useForm({
    validationSchema: genreSchema,
    initialValues: {
        nameEn: '',
        nameRu: '',
        nameTr: '',
        nameTk: ''
    }
})

const handleEditClick = (genre: GenreItem) => {
    editingGenreId.value = genre.id
    setValues({
        nameEn: genre.nameEn,
        nameRu: genre.nameRu,
        nameTr: genre.nameTr,
        nameTk: genre.nameTk
    })
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleModalClose = () => {
    editingGenreId.value = null
    resetForm()
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleSave = handleSubmit(async (values) => {
    try {
        const payload: GenrePayload = {
            nameEn: values.nameEn,
            nameRu: values.nameRu,
            nameTr: values.nameTr,
            nameTk: values.nameTk
        }

        if (isEditing.value) {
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
            await $fetch<GenreItem>(`${baseUrl}/admin/genres/create-genre`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                body: payload
            })

            toast.add({
                title: 'Success',
                description: 'Successfully created genre',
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
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        <DataTable
            :data="genres"
            :columns="genreColumns"
            :loading="loading"
            emptyMessage="No genres found"
            @edit="handleEditClick"
        />

        <Modal
            :isOpen="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
            :title="isEditing ? 'Edit Genre' : 'Create Genre'"
            :loading="isSubmitting"
            @save="handleSave"
            @close="handleModalClose"
        >
            <form @submit.prevent="handleSave" class="space-y-3">
                <InputField
                    id="nameEn"
                    name="nameEn"
                    placeholder="Enter name in English"
                    label="Name (En)"
                />

                <InputField
                    id="nameRu"
                    name="nameRu"
                    placeholder="Enter name in Russian"
                    label="Name (Ru)"
                />

                <InputField
                    id="nameTr"
                    name="nameTr"
                    placeholder="Enter name in Turkish"
                    label="Name (Tr)"
                />

                <InputField
                    id="nameTk"
                    name="nameTk"
                    placeholder="Enter name in Turkmen"
                    label="Name (Tk)"
                />
            </form>
        </Modal>
    </div>
</template>

<style scoped></style>
