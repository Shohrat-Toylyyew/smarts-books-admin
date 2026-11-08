<script lang="ts" setup></script>

<template>
    <div class="flex items-center gap-5 p-2 w-full">
        <AppLogo path="/dashboard" class="shrink-0" />
        <div
            class="flex-1 min-w-0 font-medium text-[20px] text-blue-950 truncate"
            :title="`${$route.meta.page}${$route.params.status ? `: ${$route.params.status}` : ''}`"
        >
            {{ `${$route.meta.page}${$route.params.status ? `: ${$route.params.status}` : ''}` }}
        </div>
    </div>
</template>

<style scoped></style>
