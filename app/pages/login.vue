<script lang="ts" setup>
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import AppLogo from '~/components/AppLogo.vue'
import Button from '~/UI/Button.vue'
import InputField from '~/UI/InputField.vue'
import type { SignInPayload, SignInResponse } from '~/types/SignIn'

const baseUrl = useRuntimeConfig().public.baseApiUrl

definePageMeta({
    layout: false
})
useHead({
    title: 'Login - SMARTS Books Admin'
})

const toast = useToast()
const tokenCookie = useCookie('token')

const loginSchema = toTypedSchema(
    z.object({
        username: z.string().min(3, 'Username must be at least 3 characters'),
        password: z.string().min(8, 'Password must be at least 8 characters')
    })
)

const { handleSubmit, isSubmitting } = useForm({
    validationSchema: loginSchema
})

const statusErrorMessages: Record<number, string> = {
    400: 'Payload validation failed',
    401: 'Invalid username or password',
    403: 'Admin user is blocked'
}

const getLoginErrorMessage = (error: unknown): string => {
    if (typeof error === 'object' && error !== null) {
        const err = error as { statusCode?: number; data?: { message?: string } }

        if (err.statusCode !== undefined && err.statusCode in statusErrorMessages) {
            return String(statusErrorMessages[err.statusCode])
        }

        if (typeof err.data?.message === 'string') {
            return err.data.message
        }
    }

    return 'An unexpected error occurred'
}

const handleLogin = handleSubmit(async (values) => {
    const payload: SignInPayload = {
        username: values.username,
        password: values.password
    }

    try {
        const response = await $fetch<SignInResponse>(`${baseUrl}/admin/auth/sign-in`, {
            method: 'POST',
            body: payload
        })

        tokenCookie.value = response.token

        toast.add({
            title: 'Success',
            description: 'Successfully signed in',
            color: 'success'
        })

        await navigateTo('/admin')
    } catch (error: unknown) {
        toast.add({
            title: 'Error',
            description: getLoginErrorMessage(error),
            color: 'error'
        })
    }
})
</script>

<template>
    <div class="flex justify-center items-center h-screen">
        <form
            class="flex flex-col justify-center items-center gap-5 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-10 border border-white/60 rounded-2xl w-100"
            @submit="handleLogin"
        >
            <AppLogo :size="100" />

            <InputField
                id="username"
                name="username"
                placeholder="Enter username"
                label="Username"
            />

            <InputField
                id="password"
                name="password"
                type="password"
                placeholder="Enter password"
                label="Password"
            />

            <Button
                type="submit"
                title="Login"
                variant="primary-blue"
                class="mt-5"
                :loading="isSubmitting"
            />
        </form>
    </div>
</template>
