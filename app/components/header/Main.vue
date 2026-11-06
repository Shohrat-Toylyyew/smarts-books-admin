<script lang="ts" setup>
import Button from '~/UI/Button.vue'

const toggleStore = useToggleStore()
</script>

<template>
    <div
        class="z-50 flex justify-between items-center gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-3 border-white/60 rounded-2xl w-full h-15"
    >
        <div></div>
        <div class="flex gap-3">
            <Button
                @click="toggleStore.handleOpen(TOGGLE_KEYS.toggleModalAdd)"
                variant="primary-blue"
                title="Add +"
            />
            <Profile />
        </div>
    </div>
</template>

<style scoped></style>
