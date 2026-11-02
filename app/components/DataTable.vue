<script setup lang="ts" generic="T extends Record<string, any>">
import { computed } from 'vue'
import Icon from '~/UI/icon/Icon.vue'

const props = defineProps<{
    data?: T[]
    columns: Column[]
    page?: number
    limit?: number
    totalCount?: number
    loading?: boolean
    emptyMessage?: string
}>()

const items = computed(() => props.data ?? [])

const emit = defineEmits<{
    edit: [row: T]
    delete: [row: T]
    'update:page': [page: number]
}>()

const page = props.page ?? 1
const limit = props.limit ?? 20
const totalCount = props.totalCount ?? 0

const pageCount = Math.ceil(totalCount / limit)

const rowIndex = (index: number) => (page - 1) * limit + index + 1

const handleEdit = (row: T) => emit('edit', row)
const handleDelete = (row: T) => emit('delete', row)

const prevPage = () => {
    if (page > 1) emit('update:page', page - 1)
}

const nextPage = () => {
    if (page < pageCount) emit('update:page', page + 1)
}
</script>

<template>
    <div class="relative shadow-sm border border-gray-200/60 rounded-xl w-full overflow-x-auto">
        <table class="divide-y divide-gray-200 min-w-full text-sm text-left">
            <thead
                class="bg-gray-50 font-medium text-[10px] text-gray-700 uppercase tracking-wider"
            >
                <tr>
                    <th class="px-4 py-3 w-10">#</th>
                    <th
                        v-for="column in columns"
                        :key="column.key"
                        class="px-4 py-3 font-semibold text-gray-800"
                    >
                        {{ column.label }}
                    </th>
                    <th class="px-4 py-3 w-28 text-center">Actions</th>
                </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100 text-gray-900">
                <!-- Loading State Row -->
                <template v-if="loading">
                    <tr>
                        <td
                            :colspan="columns.length + 2"
                            class="px-4 py-12 text-gray-500 text-center"
                        >
                            <div class="flex flex-col justify-center items-center gap-3">
                                <svg
                                    class="w-6 h-6 text-blue-600 animate-spin"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <circle
                                        class="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        stroke-width="4"
                                    ></circle>
                                    <path
                                        class="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    ></path>
                                </svg>
                                <span class="font-medium text-xs">Loading records...</span>
                            </div>
                        </td>
                    </tr>
                </template>

                <!-- Empty State Row -->
                <template v-else-if="items.length === 0">
                    <tr>
                        <td
                            :colspan="columns.length + 2"
                            class="px-4 py-12 text-gray-500 text-center"
                        >
                            <div class="flex flex-col justify-center items-center gap-2">
                                <Icon name="emptyList" />
                                <span class="font-medium text-gray-600 text-sm">{{
                                    emptyMessage || 'No records found'
                                }}</span>
                            </div>
                        </td>
                    </tr>
                </template>

                <!-- Data Rows -->
                <template v-else>
                    <tr
                        v-for="(row, index) in items"
                        :key="row.id || index"
                        class="hover:bg-gray-50 transition"
                    >
                        <td class="px-4 py-3 text-gray-500">{{ rowIndex(index) }}</td>
                        <td v-for="column in columns" :key="column.key" class="px-4 py-3">
                            {{ row[column.key] }}
                        </td>
                        <td class="flex justify-center items-center gap-2 px-4 py-3">
                            <button
                                @click="handleEdit(row)"
                                class="hover:bg-blue-50 p-2 rounded-md text-blue-600 transition"
                                title="Edit"
                            >
                                <svg
                                    class="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                    />
                                </svg>
                            </button>
                            <button
                                @click="handleDelete(row)"
                                class="hover:bg-red-50 p-2 rounded-md text-red-600 transition"
                                title="Delete"
                            >
                                <svg
                                    class="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                </svg>
                            </button>
                        </td>
                    </tr>
                </template>
            </tbody>
        </table>

        <!-- Pagination Footer -->
        <div
            v-if="totalCount > limit"
            class="flex justify-between items-center bg-gray-50 mt-4 px-4 py-3 border-gray-200 border-t rounded-b-xl"
        >
            <div class="text-gray-600 text-xs">
                Showing {{ (page - 1) * limit + 1 }} to {{ Math.min(page * limit, totalCount) }} of
                {{ totalCount }}
            </div>

            <div class="flex items-center gap-2">
                <button
                    :disabled="page === 1"
                    @click="prevPage"
                    class="bg-gray-200 hover:bg-gray-200 disabled:opacity-50 px-3 py-1 rounded-md text-gray-700 text-sm disabled:cursor-not-allowed"
                >
                    Previous
                </button>

                <div class="flex items-center gap-1 px-2 py-1">
                    <span class="text-gray-600 text-xs">Page {{ page }} of {{ pageCount }}</span>
                </div>

                <button
                    :disabled="page === pageCount"
                    @click="nextPage"
                    class="bg-gray-200 hover:bg-gray-200 disabled:opacity-50 px-3 py-1 rounded-md text-gray-700 text-sm disabled:cursor-not-allowed"
                >
                    Next
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped></style>
