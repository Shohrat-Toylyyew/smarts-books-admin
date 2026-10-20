<script lang="ts" setup>
definePageMeta({
    layout: 'admin',
    page: 'Files',
    validate(route) {
        return ['pending', 'accepted', 'blocked'].includes(route.params.status as string)
    }
})
useHead({
    title: 'Files - SMARTS Books Admin'
})
</script>

<template>
    <div class="">{{ $route.path }}</div>
</template>

<style scoped></style>
