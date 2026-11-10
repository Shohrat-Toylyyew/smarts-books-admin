<script lang="ts" setup>
import Button from '~/UI/Button.vue'
import SearchField from '~/UI/SearchField.vue'

const {
    searchQuery,
    searchPlaceholder,
    showSearch,
    createButtonText,
    showCreateButton,
    createButtonAction
} = useHeaderState()
</script>

<template>
    <div
        class="z-50 flex justify-between items-center gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg px-4 py-3 border-white/60 rounded-2xl w-full h-15"
    >
        <!-- Global Search Bar -->
        <div v-if="showSearch" class="w-72">
            <SearchField v-model="searchQuery" :placeholder="searchPlaceholder" />
        </div>
        <div v-else></div>

        <!-- Dynamic Action Button & Profile -->
        <div class="flex items-center gap-3">
            <Button
                v-if="showCreateButton"
                type="button"
                variant="primary-blue"
                :title="createButtonText"
                @click="createButtonAction()"
            />
            <Profile />
        </div>
    </div>
</template>

<style scoped></style>
