// app/middleware/reset-header.global.ts
export default defineNuxtRouteMiddleware((to) => {
  const { tabs, activeTab, onTabChange, showCreateButton, createButtonAction } = useHeaderState()

  const tabPages = ['Users', 'Admins', 'Files']
  const currentPage = (to.meta as { page?: string }).page

  if (!tabPages.includes(currentPage as string)) {
    tabs.value = []
    activeTab.value = null
    onTabChange.value = () => {}
    showCreateButton.value = true
    createButtonAction.value = () => {}
  }
})
