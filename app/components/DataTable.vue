<script setup lang="ts" generic="T extends Record<string, any>">
import { computed } from 'vue'
import { formatBoolean } from '~/composables/helpers/format-boolean'
import Icon from '~/UI/icon/Icon.vue'

const props = withDefaults(
    defineProps<{
        data: T[]
        columns: Column[]
        loading?: boolean
        emptyMessage?: string
        disableView?: boolean
    }>(),
    { emptyMessage: '', disableView: false }
)

const items = computed(() => props.data ?? [])
const paginationStore = usePaginationStore()
const { currentPage, limit } = storeToRefs(paginationStore)
const baseFileUrl = useRuntimeConfig().public.baseFileUrl
const { locale } = useI18n()

const { formatEnumValue, isEnumColumn } = useEnums()

const emit = defineEmits<{
    view: [row: T]
    edit: [row: T]
    delete: [row: T]
}>()

const rowIndex = (index: number) => (currentPage.value - 1) * limit.value + index + 1

const handleView = (row: T) => emit('view', row)
const handleEdit = (row: T) => emit('edit', row)
const handleDelete = (row: T) => emit('delete', row)

const getLocalizedValue = (row: T, key: string) => {
    if (row[key] !== undefined && row[key] !== null) {
        return row[key]
    }

    const currentLang = locale.value.charAt(0).toUpperCase() + locale.value.slice(1)
    const localizedKey = `${key}${currentLang}`
    const englishKey = `${key}En`

    if (row[localizedKey] !== undefined && row[localizedKey] !== null && row[localizedKey] !== '') {
        return row[localizedKey]
    }

    if (row[englishKey] !== undefined && row[englishKey] !== null && row[englishKey] !== '') {
        return row[englishKey]
    }

    return row[key] ?? '-'
}
</script>

<template>
    <div
        class="relative shadow-sm border border-gray-200/60 rounded-xl w-full min-w-0 max-w-full overflow-x-auto"
    >
        <table class="divide-y divide-gray-200 min-w-full text-sm text-left table-fixed">
            <thead
                class="top-0 sticky bg-gray-50 font-medium text-[10px] text-gray-700 uppercase tracking-wider"
            >
                <tr>
                    <th class="px-4 py-3 w-16"></th>
                    <th
                        v-for="column in columns"
                        :key="column.key"
                        class="px-4 py-3 font-semibold text-gray-800"
                    >
                        {{ column.label }}
                    </th>
                    <th class="px-4 py-3 w-36 text-center"></th>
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
                                <span class="font-medium text-xs">Loading...</span>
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

                        <td
                            v-for="column in columns"
                            :key="column.key"
                            class="px-4 py-3 align-middle"
                        >
                            <!-- Handle Avatar / Image columns -->
                            <template
                                v-if="
                                    column.key === 'avatar' ||
                                    column.key === 'authorImage' ||
                                    column.key === 'image'
                                "
                            >
                                <NuxtImg
                                    v-if="row[column.key]"
                                    :src="`${baseFileUrl}/${row[column.key]}`"
                                    :alt="`Image ${index}`"
                                    class="border border-gray-200 rounded-[12px] w-16 min-w-16 h-16 object-cover"
                                />
                                <div
                                    v-else
                                    class="flex justify-center items-center bg-gray-100 rounded-[8px] w-16 min-w-16 h-16 text-gray-400 text-xs"
                                >
                                    -
                                </div>
                            </template>

                            <!-- Handle Boolean values with custom texts via composable helper -->
                            <template v-else-if="typeof row[column.key] === 'boolean'">
                                <span
                                    :class="
                                        row[column.key]
                                            ? 'text-green-600 font-medium'
                                            : 'text-red-600 font-medium'
                                    "
                                >
                                    {{
                                        formatBoolean(
                                            row[column.key],
                                            column.trueText,
                                            column.falseText
                                        )
                                    }}
                                </span>
                            </template>

                            <!-- Default text handler with localization & fallback support -->
                            <template v-else>
                                <div
                                    class="max-w-xs md:max-w-sm truncate"
                                    :title="getLocalizedValue(row, column.key)"
                                >
                                    {{
                                        (isEnumColumn(
                                            column.key,
                                            getLocalizedValue(row, column.key)
                                        )
                                            ? formatEnumValue(
                                                  column.key,
                                                  getLocalizedValue(row, column.key)
                                              )
                                            : getLocalizedValue(row, column.key)) ?? '-'
                                    }}
                                </div>
                            </template>
                        </td>

                        <td class="px-4 py-3 text-center align-middle">
                            <div class="flex justify-center items-center gap-2">
                                <button
                                    v-if="!disableView"
                                    class="hover:bg-gray-100 p-1 rounded-md text-blue-600 transition cursor-pointer"
                                    title="View"
                                    @click="handleView(row)"
                                >
                                    <Icon name="eye" :size="16" />
                                </button>
                                <button
                                    class="hover:bg-blue-50 p-1 rounded-md text-orange-400 transition cursor-pointer"
                                    title="Edit"
                                    @click="handleEdit(row)"
                                >
                                    <Icon name="edit" />
                                </button>
                                <button
                                    class="hover:bg-red-50 p-1 rounded-md text-red-600 transition cursor-pointer"
                                    title="Delete"
                                    @click="handleDelete(row)"
                                >
                                    <Icon name="delete" />
                                </button>
                            </div>
                        </td>
                    </tr>
                </template>
            </tbody>
        </table>
    </div>
</template>

<style scoped></style>
