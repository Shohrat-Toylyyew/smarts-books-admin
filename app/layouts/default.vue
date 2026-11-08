<script lang="ts" setup></script>

<template>
    <div class="p-2 w-full h-screen">
        <div
            class="flex gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-3 border-white/60 rounded-2xl w-full h-full"
        >
            <SidebarMain />

            <div class="flex flex-col gap-3 w-full min-w-0">
                <HeaderMain />

                <div
                    :key="$route.path"
                    class="flex flex-1 gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg border-white/60 rounded-2xl min-w-0 overflow-hidden"
                >
                    <slot></slot>
                </div>

                <FooterMain />
            </div>
        </div>
    </div>
</template>

<style scoped></style>
