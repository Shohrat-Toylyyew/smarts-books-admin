<script lang="ts" setup>
import { useForm, useFieldArray } from 'vee-validate'
import type { FileItem, FilePayload, CreateMultipleFilesPayload } from '~/types/FIle'
import type { Language } from '~/types/enums/Language'
import ModalEdit from '~/components/modal/book-files/ModalEdit.vue'
import ModalConfirmDelete from '~/components/modal/common/ModalConfirmDelete.vue'
import ModalView from '~/components/modal/book-files/ModalView.vue'
import { useBookFileSchema } from '~/composables/schema/useBookFileSchema'
import { useBookFileColumns } from '~/composables/columns/useBookFileColumns'
import { Page } from '~/types/enums/Page'
import DataTable from '~/components/DataTable.vue'
import { useBookFileFilesStore } from '~/stores/data/useBookFilesStore'
import { useBooksStore } from '~/stores/data/useBooksStore'
import { useUsersStore } from '~/stores/data/useUsersStore'
import { useHeaderState } from '~/composables/useHeaderState'
import { useEnums } from '~/composables/useEnums'
import { useLocalizedName } from '~/composables/useLocalizedName'
import type { BookFormat } from '~/types/enums/Format'
import type { FileStatus } from '~/types/enums/FileStatus'
definePageMeta({
  page: 'Files',
  validate(route) {
    const { fileStatusesRaw } = useEnums()
    return fileStatusesRaw
      .map((status) => status.toLowerCase())
      .includes((route.params.fileStatus as string) ?? '')
  }
})
useHead({
  title: 'Files - SMARTS Books Admin'
})

const baseFileUrl = useRuntimeConfig().public.baseFileUrl
const toggleStore = useToggleStore()
const toast = useToast()
const paginationStore = usePaginationStore()
const route = useRoute()

const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
const bookFileStore = useBookFileFilesStore()
const bookStore = useBooksStore()
const userStore = useUsersStore()

const { bookFilesList, bookFile, totalCount } = storeToRefs(bookFileStore)
const { booksList } = storeToRefs(bookStore)
const { usersList } = storeToRefs(userStore)
const { isLoading, LOADING_KEYS, performWithLoading } = usePerformWithLoading()
const { bookFileSchema } = useBookFileSchema()
const { bookFileColumns } = useBookFileColumns()

const { getLocalized } = useLocalizedField()
const { getName } = useLocalizedName()

const editingFileId = ref<string | null>(null)
const deletingFile = ref<FileItem | null>(null)

const isEditing = computed(() => editingFileId.value !== null)

const bookOptions = computed(
  () =>
    booksList.value?.map((b) => ({
      label: getLocalized(b, 'name'),
      value: b.id
    })) || []
)

const uploaderOptions = computed(
  () =>
    usersList.value?.map((u) => ({
      label: u.fullName || u.username,
      value: u.id
    })) || []
)

// Table display: resolve bookId to localized book name while keeping the
// raw bookFilesList (and its ids) intact for the edit/create forms.
const formattedBookFilesList = computed<FileItem[]>(
  () =>
    bookFilesList.value?.map((file: FileItem) => ({
      ...file,
      bookId: getName(booksList.value, file.bookId, {
        labelField: 'name',
        fallback: ''
      }),
      uploaderId: getName(usersList.value, file.uploaderId, {
        labelField: 'fullName',
        fallback: ''
      })
    })) || []
)

// Resolved book name for the view modal
const viewBookName = computed(() => {
  if (!bookFile.value?.bookId) return ''
  return getName(booksList.value, bookFile.value.bookId, {
    labelField: 'name',
    fallback: ''
  })
})

const viewUploaderName = computed(() => {
  const uploaderId = bookFile.value?.uploaderId
  if (!uploaderId) return ''

  const user = usersList.value?.find((u) => u.id === uploaderId)
  return user?.fullName || user?.username || ''
})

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

searchPlaceholder.value = 'Search files...'
createButtonText.value = 'Create Files'
createButtonAction.value = () => handleOpenCreateModal()
showCreateButton.value = true

const currentStatus = computed(() => String(route.params.fileStatus).toUpperCase())

// --- Tabs configuration ---
const fileStatusTabs = [
  { label: 'Pending', value: 'PENDING' as string | boolean },
  { label: 'Accepted', value: 'ACCEPTED' as string | boolean },
  { label: 'Blocked', value: 'BLOCKED' as string | boolean }
]

tabs.value = fileStatusTabs
activeTab.value = currentStatus.value

watch(currentStatus, (newStatus) => {
  activeTab.value = newStatus
})

const handleTabChange = (val: string | boolean): void => {
  navigateTo(`/book-files/${String(val).toLowerCase()}`)
}

onTabChange.value = handleTabChange

onMounted(async () => {
  paginationStore.setPageKey(`${Page.FILE}_${currentStatus.value}`)
  await Promise.all([bookStore.fetchBooks(1, 100), userStore.fetchUsers(1, 100)])
})

const loadBookFilesData = async () => {
  await performWithLoading(LOADING_KEYS.isLoadData, async () => {
    try {
      await bookFileStore.fetchBookFiles({
        page: currentPage.value,
        limit: limit.value,
        search: search.value,
        status: currentStatus.value as FileStatus
      })
      totalItems.value = totalCount.value
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } }
      toast.add({
        title: 'Error',
        description: err.data?.message || 'Failed to fetch files',
        color: 'error'
      })
    }
  })
}

const loadBookFileDataById = async (id: string) => {
  try {
    return await bookFileStore.fetchBookFileById(id)
  } catch (error: unknown) {
    const err = error as { data?: { message?: string } }
    toast.add({
      title: 'Error',
      description: err.data?.message || 'Failed to fetch file details',
      color: 'error'
    })
    return null
  }
}

watch([currentPage, limit], loadBookFilesData)

let searchTimeout: NodeJS.Timeout | null = null
watch(search, () => {
  currentPage.value = 1
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(loadBookFilesData, 400)
})

loadBookFilesData()

const initialValues: FilePayload = {
  fileUrl: '',
  fileSizeByte: 0,
  format: 'PDF' as BookFormat,
  language: null as Language | null,
  bookId: null,
  uploaderId: null
}

const { handleSubmit, isSubmitting, resetForm, setFieldValue } = useForm({
  validationSchema: bookFileSchema,
  initialValues: {
    books: [initialValues]
  }
})

const { fields, push, remove } = useFieldArray('books')

const handleOpenCreateModal = () => {
  editingFileId.value = null
  bookFile.value = null
  resetForm({
    values: {
      books: [initialValues]
    }
  })
  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

type BookFieldPath<K extends keyof FilePayload> = `books[${number}].${K}`

const setBookFieldValue = <K extends keyof FilePayload>(
  index: number,
  field: K,
  value: FilePayload[K]
) => {
  const path = `books[${index}].${field}` as BookFieldPath<K>
  setFieldValue(path as never, value as never)
}

const handleFileUploadComplete = (data: {
  index: number
  fileSizeByte: number
  format: string
}) => {
  setBookFieldValue(data.index, 'fileSizeByte', data.fileSizeByte)
  setBookFieldValue(data.index, 'format', data.format.toUpperCase() as BookFormat)
}

const handleViewClick = async (fileListItem: FileItem) => {
  const fetchedFile = await loadBookFileDataById(fileListItem.id)
  if (!fetchedFile) return
  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalView)
}

const handleViewModalClose = () => {
  bookFile.value = null
  toggleStore.handleClose(TOGGLE_KEYS.toggleModalView)
}

const handleSwitchToEditFromView = async () => {
  if (!bookFile.value) return
  const fetchedFile = bookFile.value
  handleViewModalClose()

  editingFileId.value = fetchedFile.id

  resetForm({
    values: {
      books: [
        {
          fileUrl: fetchedFile.fileUrl,
          fileSizeByte: fetchedFile.fileSizeByte,
          format: fetchedFile.format,
          language: fetchedFile.language,
          bookId: fetchedFile.bookId,
          status: fetchedFile.status,
          downloadCount: fetchedFile.downloadCount,
          uploaderId: fetchedFile.uploaderId
        }
      ]
    }
  })

  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleEditClick = async (fileListItem: FileItem) => {
  const fetchedFile = await loadBookFileDataById(fileListItem.id)
  if (!fetchedFile) return

  editingFileId.value = fetchedFile.id

  resetForm({
    values: {
      books: [
        {
          fileUrl: fetchedFile.fileUrl,
          fileSizeByte: fetchedFile.fileSizeByte,
          format: fetchedFile.format,
          language: fetchedFile.language,
          bookId: fetchedFile.bookId,
          status: fetchedFile.status,
          downloadCount: fetchedFile.downloadCount,
          uploaderId: fetchedFile.uploaderId
        }
      ]
    }
  })

  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)
}

const handleModalClose = () => {
  editingFileId.value = null
  bookFile.value = null
  resetForm()
  toggleStore.handleClose(TOGGLE_KEYS.toggleModalAdd)
}

const handleDeleteClick = (fileItem: FileItem) => {
  deletingFile.value = fileItem
  toggleStore.handleOpen(TOGGLE_KEYS.toggleModalConfirm)
}

const handleDeleteModalClose = () => {
  deletingFile.value = null
  toggleStore.handleClose(TOGGLE_KEYS.toggleModalConfirm)
}

const handleSave = handleSubmit(async (values) => {
  try {
    if (isEditing.value && editingFileId.value !== null) {
      const formValues = values.books[0]
      if (!formValues) return
      const payload: FilePayload = {
        fileUrl: formValues.fileUrl,
        fileSizeByte: formValues.fileSizeByte,
        format: formValues.format as BookFormat,
        language: formValues.language as Language | null,
        bookId: formValues.bookId,
        status: formValues.status as FileStatus | undefined,
        downloadCount: formValues.downloadCount ?? 0,
        uploaderId: formValues.uploaderId
      }

      await bookFileStore.updateBookFile(editingFileId.value, payload)

      toast.add({
        title: 'Success',
        description: 'Successfully updated file',
        color: 'success'
      })
    } else {
      const payload: CreateMultipleFilesPayload = {
        books: values.books as FilePayload[]
      }
      await bookFileStore.createMultipleBookFiles(payload)

      toast.add({
        title: 'Success',
        description: `Successfully created ${values.books.length} file(s)`,
        color: 'success'
      })
    }

    handleModalClose()
    loadBookFilesData()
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

const isUpdatingStatus = ref(false)

const handleStatusChange = async (newStatus: FileStatus) => {
  if (!bookFile.value || bookFile.value.status === newStatus) return

  const currentFile = bookFile.value
  isUpdatingStatus.value = true

  try {
    const payload: FilePayload = {
      fileUrl: currentFile.fileUrl,
      fileSizeByte: currentFile.fileSizeByte,
      format: currentFile.format,
      language: currentFile.language,
      bookId: currentFile.bookId,
      status: newStatus,
      downloadCount: currentFile.downloadCount ?? 0,
      uploaderId: currentFile.uploaderId
    }

    await bookFileStore.updateBookFile(currentFile.id, payload)

    bookFile.value = {
      ...currentFile,
      status: newStatus
    }

    toast.add({
      title: 'Success',
      description: `File status updated to ${newStatus.toLowerCase()}`,
      color: 'success'
    })

    await loadBookFilesData()
  } catch (error: unknown) {
    const err = error as { data?: { message?: string } }
    toast.add({
      title: 'Error',
      description: err.data?.message || 'Failed to update file status',
      color: 'error'
    })
  } finally {
    isUpdatingStatus.value = false
  }
}

const confirmDelete = async () => {
  if (!deletingFile.value) return

  const fileId = deletingFile.value.id

  await performWithLoading(LOADING_KEYS.isConfirm, async () => {
    try {
      await bookFileStore.deleteBookFile(fileId)

      bookFilesList.value = bookFilesList.value.filter((item) => item.id !== fileId)
      totalItems.value -= 1

      toast.add({
        title: 'Success',
        description: 'Successfully deleted file',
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
      :data="formattedBookFilesList"
      :columns="bookFileColumns"
      :loading="isLoading(LOADING_KEYS.isLoadData)"
      empty-message="No files found"
      @view="handleViewClick"
      @edit="handleEditClick"
      @delete="handleDeleteClick"
    />

    <!-- View Modal -->
    <ModalView
      :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalView)"
      :file="bookFile"
      :base-file-url="baseFileUrl"
      :book-name="viewBookName"
      :uploader-name="viewUploaderName"
      :updating-status="isUpdatingStatus"
      @close="handleViewModalClose"
      @edit="handleSwitchToEditFromView"
      @status-change="handleStatusChange"
    />

    <!-- Add/Edit Modal -->
    <ModalEdit
      :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalAdd)"
      :is-editing="isEditing"
      :is-submitting="isSubmitting"
      :fields="fields"
      :initial-values="initialValues"
      :book-options="bookOptions"
      :uploader-options="uploaderOptions"
      @save="handleSave"
      @close="handleModalClose"
      @push="push"
      @remove="remove"
      @upload-complete="handleFileUploadComplete"
    />

    <!-- Delete Confirmation Modal -->
    <ModalConfirmDelete
      :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalConfirm)"
      :loading="isLoading(LOADING_KEYS.isConfirm)"
      :name="deletingFile?.fileUrl"
      :page="Page.FILE"
      @save="confirmDelete"
      @close="handleDeleteModalClose"
    />
  </div>
</template>
