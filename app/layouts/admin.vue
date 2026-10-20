<script lang="ts" setup></script>

<template>
    <div class="bg-blue-200 p-2 w-full h-screen">
        <div class="bg-blue-100 rounded-2xl w-full h-full">
            <admin-sidebar-main />
            <div>
                <admin-header-main />
                <div>
                    <slot></slot>
                </div>
                <admin-footer-main />
            </div>
        </div>
    </div>
</template>
