import { defineStore } from 'pinia'

export const TOGGLE_KEYS = {
    toggleModalAdd: 'toggle-modal-add',
    toggleModalView: 'toggle-modal-view',
    toggleModalConfirm: 'toggle-modal-delete',
    toggleModalLogOut: 'toggle-modal-log-out',
    toggleModalAccept: 'toggle-modal-accept'
} as const

export type ToggleKey = (typeof TOGGLE_KEYS)[keyof typeof TOGGLE_KEYS]

export const useToggleStore = defineStore('toggle', () => {
    const toggles = ref<Record<ToggleKey, boolean>>({} as Record<ToggleKey, boolean>)

    watch(
        toggles,
        (newToggles) => {
            const anyOpen = Object.values(newToggles).some(Boolean)
            document.body.classList.toggle('_lock', anyOpen)
        },
        { deep: true }
    )

    const isOpen = (key: ToggleKey) => {
        return !!toggles.value[key]
    }

    const handleOpen = (key: ToggleKey) => {
        toggles.value = { ...toggles.value, [key]: true }
    }

    const handleClose = (key: ToggleKey) => {
        toggles.value = { ...toggles.value, [key]: false }
    }

    const handleToggle = (key: ToggleKey) => {
        toggles.value = { ...toggles.value, [key]: !toggles.value[key] }
    }

    return {
        TOGGLE_KEYS,
        toggles,
        isOpen,
        handleOpen,
        handleClose,
        handleToggle
    }
})
