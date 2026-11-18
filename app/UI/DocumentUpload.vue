<script lang="ts" setup>
import { useField } from 'vee-validate'
import Icon from './icon/Icon.vue'

const props = defineProps<{
    name: string
    label?: string
    id?: string
}>()

const { value, errorMessage, handleBlur, setValue } = useField<string | null>(props.name)

const config = useRuntimeConfig()
const baseUrl = config.public.baseApiUrl
const token = useCookie('token')
const toast = useToast()
const baseFileUrl = config.public.baseFileUrl

const { performWithLoading, isLoading, LOADING_KEYS } = usePerformWithLoading()
const { bookFormatsRaw } = useEnums()

const fileInputRef = ref<HTMLInputElement | null>(null)
const dragOver = ref(false)

// Allowed document extensions and display string derived dynamically from BookFormat enum via useEnums
const allowedExtensions = computed(() => bookFormatsRaw.map((fmt) => fmt.toLowerCase()))
const allowedFormatsDisplay = computed(() => bookFormatsRaw.join(', '))

// Resolve full document URL for preview/download link if needed
const previewUrl = computed(() => {
    if (!value.value) return null
    return `${baseFileUrl}/${value.value}`
})

// Extract file name from path
const fileName = computed(() => {
    if (!value.value) return ''
    return value.value.split('/').pop() || value.value
})

const triggerFileSelect = () => {
    fileInputRef.value?.click()
}

const handleFileChange = async (event: Event) => {
    const target = event.target as HTMLInputElement
    if (target.files && target.files[0]) {
        await uploadFile(target.files[0])
    }
}

const handleDrop = async (event: DragEvent) => {
    dragOver.value = false
    if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
        await uploadFile(event.dataTransfer.files[0])
    }
}

const uploadFile = async (file: File) => {
    const fileExtension = file.name.split('.').pop()?.toLowerCase()

    if (!fileExtension || !allowedExtensions.value.includes(fileExtension)) {
        toast.add({
            title: 'Error',
            description: `Invalid file format. Allowed formats: ${allowedFormatsDisplay.value}`,
            color: 'error'
        })
        return
    }

    const formData = new FormData()
    formData.append('file', file)

    await performWithLoading(LOADING_KEYS.isFileUpload, async () => {
        try {
            const response = await $fetch<{
                success: boolean
                filePath: string
                fileSizeByte: number
                format: string
            }>(`${baseUrl}/admin/files/upload-document`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token.value}`
                },
                body: formData
            })

            if (response && response.filePath) {
                setValue(response.filePath)
                toast.add({
                    title: 'Success',
                    description: `Document uploaded successfully (${response.format})`,
                    color: 'success'
                })
            }
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } }
            toast.add({
                title: 'Error',
                description: err.data?.message || 'Failed to upload document',
                color: 'error'
            })
        } finally {
            if (fileInputRef.value) {
                fileInputRef.value.value = ''
            }
        }
    })
}

const removeDocument = async () => {
    if (!value.value) return

    const filePathToDelete = value.value

    await performWithLoading(LOADING_KEYS.isFileDelete, async () => {
        try {
            await $fetch<{ success: boolean; message: string }>(
                `${baseUrl}/admin/files/delete-document`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token.value}`,
                        'Content-Type': 'application/json'
                    },
                    body: { filePath: filePathToDelete }
                }
            )

            setValue(null)
            toast.add({
                title: 'Success',
                description: 'Document deleted successfully',
                color: 'success'
            })
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } }
            toast.add({
                title: 'Error',
                description: err.data?.message || 'Failed to delete document from storage',
                color: 'error'
            })
        } finally {
            if (fileInputRef.value) {
                fileInputRef.value.value = ''
            }
        }
    })
}
</script>

<template>
    <div class="flex flex-col gap-1 w-full" @blur="handleBlur">
        <label v-if="label" :for="id" class="text-[12px] text-gray-500">{{ label }}</label>

        <input
            :id="id"
            ref="fileInputRef"
            type="file"
            :accept="allowedExtensions.map((ext) => `.${ext}`).join(',')"
            class="hidden"
            @change="handleFileChange"
        />

        <!-- Upload Dropzone / Placeholder -->
        <div
            v-if="!previewUrl"
            class="flex flex-col justify-center items-center bg-white/50 hover:bg-gray-50 p-6 border-2 border-dashed rounded-lg transition-all cursor-pointer"
            :class="[
                errorMessage
                    ? 'border-red-500'
                    : dragOver
                      ? 'border-blue-600 bg-blue-50/50'
                      : 'border-gray-300 hover:border-gray-400',
                isLoading(LOADING_KEYS.isFileUpload) ? 'opacity-50 pointer-events-none' : ''
            ]"
            @click="triggerFileSelect"
            @dragover.prevent="dragOver = true"
            @dragleave.prevent="dragOver = false"
            @drop.prevent="handleDrop"
        >
            <div
                v-if="isLoading(LOADING_KEYS.isFileUpload)"
                class="flex flex-col items-center gap-2"
            >
                <div
                    class="border-2 border-blue-600 border-t-transparent rounded-full w-6 h-6 animate-spin"
                ></div>
                <span class="text-gray-500 text-xs">Uploading document...</span>
            </div>
            <template v-else>
                <div class="bg-blue-50 shadow-sm mb-2 p-2.5 rounded-full text-blue-600">
                    <Icon name="document" />
                </div>
                <p class="font-medium text-gray-700 text-sm">
                    Click to upload document or drag and drop
                </p>
                <p class="mt-1 text-gray-400 text-xs">{{ allowedFormatsDisplay }}</p>
            </template>
        </div>

        <!-- Preview / File Card -->
        <div
            v-else
            class="relative flex items-center gap-3 bg-white/50 p-3 border border-gray-300 rounded-lg"
        >
            <div
                class="flex justify-center items-center bg-blue-50 shadow-sm border border-blue-100 rounded-md w-12 h-12 text-blue-600 shrink-0"
            >
                <Icon name="document" />
            </div>
            <div class="flex-1 min-w-0">
                <p class="font-medium text-gray-800 text-xs truncate">{{ fileName }}</p>
                <p class="text-[11px] text-gray-400 truncate">{{ value }}</p>
            </div>
            <div class="flex items-center gap-2">
                <a
                    v-if="previewUrl"
                    :href="previewUrl"
                    target="_blank"
                    class="bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-md font-medium text-gray-700 text-xs transition-colors"
                >
                    View
                </a>
                <button
                    type="button"
                    class="bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md font-medium text-blue-600 text-xs transition-colors"
                    :disabled="
                        isLoading(LOADING_KEYS.isFileUpload) || isLoading(LOADING_KEYS.isFileDelete)
                    "
                    @click="triggerFileSelect"
                >
                    Change
                </button>
                <button
                    type="button"
                    class="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-md font-medium text-red-600 text-xs transition-colors"
                    :disabled="
                        isLoading(LOADING_KEYS.isFileUpload) || isLoading(LOADING_KEYS.isFileDelete)
                    "
                    @click="removeDocument"
                >
                    <span
                        v-if="isLoading(LOADING_KEYS.isFileDelete)"
                        class="border-2 border-red-600 border-t-transparent rounded-full w-3 h-3 animate-spin"
                    ></span>
                    Remove
                </button>
            </div>
        </div>

        <span v-if="errorMessage" class="mt-1 text-[11px] text-red-500">{{ errorMessage }}</span>
    </div>
</template>
