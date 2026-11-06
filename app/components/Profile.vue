<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getFirstLetters } from '~/composables/helpers/get-first-letters'
import Modal from '~/components/modal/Modal.vue'

const profileStore = useProfileStore()
const { profile } = storeToRefs(profileStore)
const toggleStore = useToggleStore()
const baseFileUrl = useRuntimeConfig().public.baseFileUrl

const isOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

const toggleDropdown = () => {
    isOpen.value = !isOpen.value
}

const openLogoutModal = () => {
    isOpen.value = false
    toggleStore.handleOpen(TOGGLE_KEYS.toggleModalLogOut)
}

const handleLogout = () => {
    const token = useCookie('token')
    token.value = null // Clears the token cookie
    toggleStore.handleClose(TOGGLE_KEYS.toggleModalLogOut)
    navigateTo('/login') // Redirects to login page
}

const handleClickOutside = (event: MouseEvent) => {
    if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
        isOpen.value = false
    }
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
    <div ref="dropdownRef" class="inline-block relative select-none">
        <div
            @click="toggleDropdown"
            class="flex justify-center items-center bg-blue-400 rounded-full w-10 h-10 overflow-hidden cursor-pointer"
        >
            <NuxtImg
                v-if="profile?.avatar"
                :src="`${baseFileUrl}/${profile?.avatar}`"
                class="w-full h-full object-cover"
            />

            <span v-else class="text-[16px] text-white">
                {{ getFirstLetters(profile?.fullName) }}
            </span>
        </div>

        <!-- Animated Dropdown Menu -->
        <Transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="transform scale-95 opacity-0 -translate-y-1"
            enter-to-class="transform scale-100 opacity-100 translate-y-0"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="transform scale-100 opacity-100 translate-y-0"
            leave-to-class="transform scale-95 opacity-0 -translate-y-1"
        >
            <div
                v-if="isOpen"
                class="right-0 z-50 absolute bg-white shadow-lg mt-2 py-1 border border-gray-200 rounded-lg w-48 origin-top-right"
            >
                <div class="flex flex-col gap-1 px-4 py-2 border-gray-100 border-b">
                    <p class="font-semibold text-gray-900 truncate">
                        {{ profile?.fullName }}
                    </p>
                    <p class="font-medium text-[12px] text-gray-500 truncate">
                        {{ profile?.role.toLowerCase() }}
                    </p>
                </div>

                <button
                    @click="openLogoutModal"
                    class="hover:bg-gray-100 px-4 py-2 w-full text-red-600 text-left cursor-pointer"
                >
                    Sign out
                </button>
            </div>
        </Transition>
    </div>

    <!-- Logout Confirmation Modal -->
    <Modal
        :is-open="toggleStore.isOpen(TOGGLE_KEYS.toggleModalLogOut)"
        title="Are you sure you want to log out?"
        save-text="Yes"
        cancel-text="No"
        @close="toggleStore.handleClose(TOGGLE_KEYS.toggleModalLogOut)"
        @save="handleLogout"
    >
        <p class="text-gray-600 text-sm">
            You will be signed out of your account and redirected to the login page.
        </p>
    </Modal>
</template>

<style scoped></style>
