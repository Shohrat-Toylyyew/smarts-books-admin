<script lang="ts" setup>
import AppMenu from './components/AppMenu.vue'
import Header from './components/Header.vue'
</script>

<template>
    <div
        class="flex flex-col gap-8 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg px-3 py-2 border border-white/60 rounded-2xl w-60! shrink-0"
    >
        <Header />

        <AppMenu />
    </div>
</template>

<style scoped></style>
