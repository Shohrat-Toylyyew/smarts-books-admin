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

    ssr: false,

    app: {
        baseURL: process.env.NUXT_APP_BASE_URL,
        pageTransition: { name: 'page', mode: 'out-in' }
    },

    routeRules: {
        '': { redirect: { to: '/dashboard', statusCode: 302 } },
        '/book-files': { redirect: { to: '/book-files/pending', statusCode: 302 } }
    },

    i18n: {
        defaultLocale: 'tk',
        strategy: 'no_prefix',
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
        providers: {
            google: false,
            bunny: false,
            fontshare: false,
            fontsource: false
        },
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
            baseApiUrl: process.env.BASE_API_URL,
            baseFileUrl: process.env.BASE_FILE_URL
        }
    }
})
