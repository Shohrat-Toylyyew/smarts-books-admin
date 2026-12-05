<script setup lang="ts">
import { ref, watch } from 'vue'
import type { UserItem } from '~/types/User'
import Modal from '~/components/modal/Modal.vue'
import Icon from '~/UI/icon/Icon.vue'

const props = defineProps<{
  isOpen: boolean
  user: UserItem | null
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', status: boolean): void
}>()

const status = ref(props.user?.status ?? false)

watch(
  () => props.user,
  (user) => {
    status.value = user?.status ?? false
  }
)

const handleSave = () => {
  emit('save', status.value)
}
</script>

<template>
  <Modal
    :is-open="isOpen"
    title="Edit User Status"
    variant="edit"
    :loading="loading"
    save-text="Save"
    close-text="Close"
    @save="handleSave"
    @close="emit('close')"
  >
    <div v-if="user" class="space-y-5">
      <!-- User info -->
      <div class="flex items-center gap-4 bg-gray-50 p-4 border border-gray-200 rounded-lg">
        <div
          class="flex justify-center items-center bg-gray-200 rounded-[12px] w-16 h-16 text-gray-400 shrink-0"
        >
          <Icon name="users" :size="24" />
        </div>
        <div class="flex-1">
          <h4 class="font-bold text-gray-900 text-lg">{{ user.username }}</h4>
          <p class="text-gray-600 text-sm">{{ user.fullName }}</p>
          <p class="text-gray-500 text-xs truncate" :title="user.email">{{ user.email }}</p>
        </div>
        <div class="text-right">
          <span
            class="inline-block px-2.5 py-1 rounded-full font-bold text-[10px] uppercase"
            :class="user.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
          >
            {{ user.status ? 'Accepted' : 'Blocked' }}
          </span>
        </div>
      </div>

      <!-- Status toggle -->
      <div class="bg-gray-50 p-4 border border-gray-200 rounded-lg">
        <div class="flex items-center gap-3">
          <input
            id="status"
            v-model="status"
            name="status"
            type="checkbox"
            class="border-gray-300 rounded focus:ring-blue-500 w-4 h-4 text-blue-700"
          />
          <label for="status" class="text-gray-700 text-sm cursor-pointer select-none">
            Active status
          </label>
          <span class="ml-auto text-gray-500 text-xs">
            {{ status ? 'Will be Accepted' : 'Will be Blocked' }}
          </span>
        </div>
      </div>
    </div>
  </Modal>
</template>

<style scoped></style>
