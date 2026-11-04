<script lang="ts" setup>
const paginationStore = usePaginationStore()
const { totalItems, limit, currentPage } = storeToRefs(paginationStore)
</script>

<template>
    <div
        class="flex justify-end items-center gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-3 border-white/60 rounded-2xl w-full h-15"
    >
        <UPagination
            v-model:page="currentPage"
            active-color="secondary"
            :items-per-page="limit"
            :total="totalItems"
        />
    </div>
</template>

<style scoped></style>
