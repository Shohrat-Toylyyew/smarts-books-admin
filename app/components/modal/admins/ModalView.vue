<script setup lang="ts">
import type { AdminItem } from '~/types/Admin'
import Modal from '~/components/modal/Modal.vue'

defineProps<{
    isOpen: boolean
    admin: AdminItem | null
    baseFileUrl: string
    loading?: boolean
}>()

const emit = defineEmits<{
    (e: 'close' | 'edit'): void
}>()
</script>

<template>
    <Modal
        :is-open="isOpen"
        title="Admin Details"
        edit-text="Edit Admin"
        variant="view"
        :loading="loading"
        @close="emit('close')"
        @edit="emit('edit')"
    >
        <div v-if="admin" class="space-y-6">
            <!-- Image & Basic Info -->
            <div class="flex items-center gap-4 bg-gray-50 p-4 border border-gray-200 rounded-lg">
                <NuxtImg
                    v-if="admin.avatar"
                    :src="`${baseFileUrl}/${admin.avatar}`"
                    alt="Admin Avatar"
                    class="border border-gray-200 rounded-[12px] w-20 h-20 object-cover"
                />
                <div
                    v-else
                    class="flex justify-center items-center bg-gray-200 rounded-[12px] w-20 h-20 text-gray-400 text-xs"
                >
                    No Image
                </div>
                <div>
                    <h4 class="font-bold text-gray-900 text-lg">{{ admin.username }}</h4>
                    <p class="text-gray-500 text-sm">{{ admin.role }}</p>
                </div>
            </div>

            <!-- Details -->
            <div class="gap-4 grid grid-cols-1 md:grid-cols-2">
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Full Name</span>
                    <span class="font-medium text-gray-800">{{ admin.fullName || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Role</span>
                    <span class="font-medium text-gray-800">{{ admin.role || '-' }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Status</span>
                    <span class="font-medium text-gray-800">{{
                        admin.status ? 'Active' : 'Blocked'
                    }}</span>
                </div>
                <div class="bg-gray-50 p-3 border border-gray-200 rounded-md">
                    <span class="block font-medium text-gray-400 text-xs uppercase">Avatar</span>
                    <span class="font-medium text-gray-800 truncate">{{
                        admin.avatar || '-'
                    }}</span>
                </div>
            </div>
        </div>
    </Modal>
</template>

<style scoped></style>
