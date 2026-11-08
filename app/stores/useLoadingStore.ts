import { defineStore } from 'pinia'
import { ref } from 'vue'

export const LOADING_KEYS = {
    isAddData: 'is-add-data',
    isLoadData: 'is-load-data',
    isConfirm: 'is-confirm',
    isDragging: 'is-dragging',
    isFileDelete: 'is-file-delete',
    isFileUpload: 'is-file-upload'
} as const

export type LoadingKey = (typeof LOADING_KEYS)[keyof typeof LOADING_KEYS]

export const useLoadingStore = defineStore('loading', () => {
    const loadings = ref<Record<LoadingKey, boolean>>({} as Record<LoadingKey, boolean>)

    function isLoading(key: LoadingKey) {
        return !!loadings.value[key]
    }

    function startLoading(key: LoadingKey) {
        loadings.value = { ...loadings.value, [key]: true }
    }

    function stopLoading(key: LoadingKey) {
        loadings.value = { ...loadings.value, [key]: false }
    }

    async function withLoading(key: LoadingKey, fn: () => Promise<void> | void) {
        try {
            startLoading(key)
            await fn()
        } finally {
            stopLoading(key)
        }
    }

    return {
        LOADING_KEYS,
        loadings,
        isLoading,
        startLoading,
        stopLoading,
        withLoading
    }
})
