export default defineNuxtRouteMiddleware((to) => {
    if (to.path.startsWith('/admin')) {
        const token = useCookie('token')

        if (!token.value && to.path !== '/admin/login') {
            return navigateTo('/admin/login')
        }

        if (token.value && to.path === '/admin/login') {
            return navigateTo('/admin/dashboard')
        }
    }
})
