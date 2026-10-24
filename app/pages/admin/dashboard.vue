<script lang="ts" setup>
definePageMeta({
    layout: 'admin',
    page: 'Dashboard'
})
useHead({
    title: 'Dashboard - SMARTS Books Admin'
})
</script>

<template>
    <div class="">
        {{ $route.path }}
    </div>
</template>

<style scoped></style>
