<script lang="ts" setup>
import { formatBoolean } from '~/composables/helpers/format-boolean'

const { formatLabel } = useEnums()
const route = useRoute()

const queryStatus: boolean = route.query.status === 'true' ? true : false
</script>

<template>
    <div class="flex items-center gap-5 p-2 w-full">
        <AppLogo path="/dashboard" class="shrink-0" />
        <div class="flex flex-col flex-1 min-w-0 truncate">
            <span class="font-medium text-[20px] text-blue-950 truncate">
                {{ $route.meta.page }}
            </span>
            <span
                v-if="$route.params.fileStatus"
                class="font-normal text-[14px] text-gray-500 truncate"
            >
                {{ formatLabel($route.params.fileStatus as string) }}
            </span>
            <span v-if="$route.query.status" class="font-normal text-[14px] text-gray-500 truncate">
                {{ formatBoolean(queryStatus, 'Accepted', 'Blocked') }}
            </span>
        </div>
    </div>
</template>
