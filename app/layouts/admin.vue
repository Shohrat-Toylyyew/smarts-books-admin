<script lang="ts" setup>
const route = useRoute()
</script>

<template>
    <div class="p-2 w-full h-screen">
        <div
            class="flex gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-3 border-white/60 rounded-2xl w-full h-full"
        >
            <admin-sidebar-main />

            <div class="flex flex-col flex-1 gap-3">
                <admin-header-main />

                <Transition name="page" mode="out-in">
                    <div
                        :key="route.path"
                        class="flex flex-1 gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-3 border-white/60 rounded-2xl w-full"
                    >
                        <slot></slot>
                    </div>
                </Transition>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Page change transition — only the right-side content area animates */
.page-enter-active,
.page-leave-active {
    transition:
        opacity 250ms ease,
        transform 250ms ease;
}

.page-enter-from {
    opacity: 0;
    transform: translateY(12px);
}

.page-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}
</style>
