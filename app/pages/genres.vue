<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import InputField from '~/UI/InputField.vue'
import type {
    GenreItem,
    GenresResponse,
    CreateMultipleGenresPayload,
    GenrePayload
} from '~/types/Genre'
import Icon from '~/UI/icon/Icon.vue'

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
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)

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

// Validation schema for an individual genre row
const singleGenreSchema = {
    nameEn: z.string().min(1, 'Name En is required'),
    nameRu: z.string().min(1, 'Name Ru is required'),
    nameTr: z.string().min(1, 'Name Tr is required'),
    nameTk: z.string().min(1, 'Name Tk is required')
}

const genreSchema = toTypedSchema(
    z.object({
        genres: z.array(z.object(singleGenreSchema)).min(1, 'At least one genre is required')
    })
)

const { handleSubmit, isSubmitting, resetForm, setValues } = useForm({
    validationSchema: genreSchema,
    initialValues: {
        genres: [{ nameEn: '', nameRu: '', nameTr: '', nameTk: '' }]
    }
})

const { fields, push, remove } = useFieldArray('genres')

const handleOpenCreateModal = () => {
    editingGenreId.value = null
    resetForm({
        values: {
            genres: [{ nameEn: '', nameRu: '', nameTr: '', nameTk: '' }]
        }
    })
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleEditClick = (genre: GenreItem) => {
    editingGenreId.value = genre.id
    resetForm({
        values: {
            genres: [
                {
                    nameEn: genre.nameEn,
                    nameRu: genre.nameRu,
                    nameTr: genre.nameTr,
                    nameTk: genre.nameTk
                }
            ]
        }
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
        if (isEditing.value && editingGenreId.value !== null) {
            const payload: GenrePayload = values.genres[0] ?? {
                nameEn: '',
                nameRu: '',
                nameTr: '',
                nameTk: ''
            }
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
            :title="isEditing ? 'Edit Genre' : 'Create Multiple Genres'"
            :loading="isSubmitting"
            @save="handleSave"
            @close="handleModalClose"
        >
            <form @submit.prevent="handleSave" class="space-y-6">
                <div class="space-y-4 pr-1 max-h-[60vh] overflow-y-auto">
                    <div
                        v-for="(field, index) in fields"
                        :key="field.key"
                        class="relative bg-gray-50 p-4 border border-gray-200 rounded-lg transition-all"
                    >
                        <div class="flex justify-between items-center mb-3">
                            <span
                                class="font-medium text-gray-700 text-xs uppercase tracking-wider"
                            >
                                Genre #{{ index + 1 }}
                            </span>
                            <button
                                v-if="!isEditing && fields.length > 1"
                                type="button"
                                class="flex items-center gap-1 font-semibold text-red-500 hover:text-red-700 text-xs transition-colors cursor-pointer"
                                @click="remove(index)"
                            >
                                <Icon name="delete" />
                                Remove
                            </button>
                        </div>

                        <div class="gap-3 grid grid-cols-1 md:grid-cols-2">
                            <InputField
                                :id="`genres[${index}].nameEn`"
                                :name="`genres[${index}].nameEn`"
                                placeholder="Enter name in English"
                                label="Name (En)"
                            />

                            <InputField
                                :id="`genres[${index}].nameRu`"
                                :name="`genres[${index}].nameRu`"
                                placeholder="Enter name in Russian"
                                label="Name (Ru)"
                            />

                            <InputField
                                :id="`genres[${index}].nameTr`"
                                :name="`genres[${index}].nameTr`"
                                placeholder="Enter name in Turkish"
                                label="Name (Tr)"
                            />

                            <InputField
                                :id="`genres[${index}].nameTk`"
                                :name="`genres[${index}].nameTk`"
                                placeholder="Enter name in Turkmen"
                                label="Name (Tk)"
                            />
                        </div>
                    </div>
                </div>

                <!-- Add Row Button (Hidden during single edit mode) -->
                <div v-if="!isEditing" class="pt-2">
                    <button
                        type="button"
                        class="flex justify-center items-center gap-2 bg-blue-50/50 py-2.5 border-2 border-blue-300 hover:border-blue-500 border-dashed rounded-lg w-full font-medium text-blue-600 hover:text-blue-700 text-sm transition-colors cursor-pointer"
                        @click="push({ nameEn: '', nameRu: '', nameTr: '', nameTk: '' })"
                    >
                        <Icon name="plus" />
                        Add Another Genre
                    </button>
                </div>
            </form>
        </Modal>
    </div>
</template>
