<script lang="ts" setup></script>

<template>
    <div class="p-2 w-full h-screen">
        <div
            class="flex gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-3 border-white/60 rounded-2xl w-full h-full"
        >
            <admin-sidebar-main />

            <div class="flex flex-col flex-1 gap-3">
                <admin-header-main />
                <div
                    class="flex flex-1 gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-3 border-white/60 rounded-2xl w-full"
                >
                    <slot></slot>
                </div>
            </div>
        </div>
    </div>
</template>
