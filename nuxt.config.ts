// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/image', '@nuxt/ui', '@nuxtjs/i18n', '@pinia/nuxt', '@vueuse/nuxt/module', 'nuxt-swiper', 'nuxt-zod'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true }
})
