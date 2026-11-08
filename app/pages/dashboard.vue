<script lang="ts" setup>
definePageMeta({
    page: 'Dashboard'
})
useHead({
    title: 'Dashboard - SMARTS Books Admin'
})
</script>

<template>
    <div class="flex flex-col flex-1 min-w-0 overflow-y-auto">
        {{ $route.path }}
    </div>
</template>

<style scoped></style>
