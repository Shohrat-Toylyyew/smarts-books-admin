<script setup lang="ts">
import InputField from '~/UI/InputField.vue'
import DropdownField from '~/UI/DropdownField.vue'
import ImageUpload from '~/UI/ImageUpload.vue'
import CheckboxField from '~/UI/CheckboxField.vue'
import Modal from '~/components/modal/Modal.vue'
import type { AdminPayload } from '~/types/Admin'

defineProps<{
    isOpen: boolean
    isEditing: boolean
    isSubmitting: boolean
    initialValues: AdminPayload
    roleOptions: { label: string; value: string }[]
}>()

const emit = defineEmits<{
    (e: 'close' | 'save'): void
}>()
</script>

<template>
    <Modal
        :is-open="isOpen"
        :title="isEditing ? 'Edit Admin' : 'Create Admin'"
        :loading="isSubmitting"
        @save="emit('save')"
        @close="emit('close')"
    >
        <form class="space-y-6" @submit.prevent="emit('save')">
            <div class="space-y-4 pr-1 max-h-[60vh] overflow-y-auto">
                <div
                    class="relative bg-gray-50 p-4 border border-gray-200 rounded-lg transition-all"
                >
                    <div class="space-y-3">
                        <InputField
                            id="username"
                            name="username"
                            placeholder="Enter username"
                            label="Username"
                        />

                        <InputField
                            id="fullName"
                            name="fullName"
                            placeholder="Enter full name"
                            label="Full Name"
                        />

                        <InputField
                            id="password"
                            name="password"
                            type="password"
                            :placeholder="
                                isEditing
                                    ? 'Leave blank to keep current password'
                                    : 'Enter password'
                            "
                            label="Password"
                        />

                        <DropdownField
                            id="role"
                            name="role"
                            label="Role"
                            placeholder="Select a role"
                            :options="roleOptions"
                        />

                        <ImageUpload
                            id="avatar"
                            name="avatar"
                            label="Avatar Image"
                            category="admin"
                        />

                        <CheckboxField
                            v-if="isEditing"
                            id="status"
                            name="status"
                            label="Active Status"
                        />
                    </div>
                </div>
            </div>
        </form>
    </Modal>
</template>

<style scoped></style>
