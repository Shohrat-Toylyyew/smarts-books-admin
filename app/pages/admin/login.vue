<script lang="ts" setup>
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import AppLogo from '~/components/AppLogo.vue'
import Button from '~/UI/Button.vue'
import InputField from '~/UI/InputField.vue'
import type { SignInPayload, SignInResponse } from '~/types/admin/SignIn'

const config = useRuntimeConfig()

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

const handleLogin = handleSubmit(async (values) => {
    try {
        const response = await $fetch<Promise<SignInResponse>>(
            `${config.public.baseApiUrl}/admin/auth/sign-in`,
            {
                method: 'POST',
                body: {
                    username: values.username,
                    password: values.password
                }
            }
        )

        tokenCookie.value = response.token

        toast.add({
            title: 'Success',
            description: 'Successfully signed in',
            color: 'success'
        })

        await navigateTo('/admin')
    } catch (error: any) {
        const statusCode = error.statusCode
        let errorMessage = 'An unexpected error occurred'

        if (statusCode === 400) {
            errorMessage = 'Payload validation failed'
        } else if (statusCode === 401) {
            errorMessage = 'Invalid username or password'
        } else if (statusCode === 403) {
            errorMessage = 'Admin user is blocked'
        } else if (error.data?.message) {
            errorMessage = error.data.message
        }

        toast.add({
            title: 'Error',
            description: errorMessage,
            color: 'error'
        })
    }
})
</script>

<template>
    <div class="flex justify-center items-center h-screen">
        <form
            @submit="handleLogin"
            class="flex flex-col justify-center items-center gap-5 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg p-10 border border-white/60 rounded-2xl w-100"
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

<style scoped></style>
