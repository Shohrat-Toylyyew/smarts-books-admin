// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
    modules: [
        '@nuxt/eslint',
        '@nuxt/image',
        '@nuxt/ui',
        '@nuxtjs/i18n',
        '@pinia/nuxt',
        '@vueuse/nuxt/module',
        'nuxt-swiper',
        'nuxt-zod',
        '@nuxt/fonts',
        '@vee-validate/nuxt'
    ],
    compatibilityDate: '2025-07-15',
    devtools: { enabled: false },

    routeRules: {
        '/admin': { redirect: { to: '/admin/dashboard', statusCode: 302 } },
        '/admin/book-files': { redirect: { to: '/admin/book-files/pending', statusCode: 302 } },
        '/admin/**': { ssr: false }
    },

    i18n: {
        defaultLocale: 'tk',
        locales: [
            { code: 'tk', name: 'Türkmen', file: 'tk.json' },
            { code: 'en', name: 'English', file: 'en.json' },
            { code: 'ru', name: 'Русский', file: 'ru.json' },
            { code: 'tr', name: 'Türkçe', file: 'tr.json' }
        ]
    },

    css: ['~/assets/css/main.css'],

    vite: {
        plugins: [tailwindcss()]
    },
    fonts: {
        families: [
            {
                name: 'Literata',
                src: [
                    '/fonts/Literata-VariableFont_opsz,wght.ttf',
                    '/fonts/Literata-Italic-VariableFont_opsz,wght.ttf'
                ]
            }
        ]
    },

    runtimeConfig: {
        public: {
            baseApiUrl: process.env.BASE_API_URL
        }
    }
})
