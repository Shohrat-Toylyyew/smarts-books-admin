<script lang="ts" setup></script>

<template>
    <div class="flex items-center gap-5">
        <AppLogo path="/dashboard" />
        <div class="font-medium text-[20px] text-blue-950">
            {{ `${$route.meta.page}${$route.params.status ? `: ${$route.params.status}` : ''}` }}
        </div>
    </div>
</template>

<style scoped></style>
