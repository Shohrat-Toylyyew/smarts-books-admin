<script lang="ts" setup>
import AppLogo from '~/components/AppLogo.vue'
import Button from '~/UI/Button.vue'
import InputField from '~/UI/InputField.vue'

definePageMeta({
    layout: false
})
useHead({
    title: 'Login - SMARTS Books Admin'
})
</script>

<template>
    <div class="flex justify-center items-center h-screen">
        <div
            class="flex flex-col justify-center items-center gap-5 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-10 border border-white/60 rounded-2xl w-100"
        >
            <AppLogo :size="100" />

            <InputField placeholder="Enter username" label="Username" />

            <InputField type="password" placeholder="Enter password" label="Password" />

            <Button title="Login" variant="primary-blue" class="mt-5" />
        </div>
    </div>
</template>

<style scoped></style>
