import { defineStore } from 'pinia'
import type { MenuItem } from '~/types/admin/Menu'

export const useAdminMenuStore = defineStore('admin-menu', () => {
    const menuItems = ref<MenuItem[]>([
        {
            label: 'Dashboard',
            icon: 'dashboard',
            to: '/admin/dashboard'
        },
        {
            label: 'Catalog',
            icon: 'catalog',
            children: [
                { label: 'Books', icon: 'book-open', to: '/admin/books' },
                { label: 'Authors', icon: 'pen-line', to: '/admin/authors' },
                { label: 'Series', icon: 'library', to: '/admin/series' },
                { label: 'Genres', icon: 'tags', to: '/admin/genres' }
            ]
        },
        {
            label: 'Files',
            icon: 'file-text',
            to: '/admin/book-files'
        },

        {
            label: 'Users',
            icon: 'users',
            to: '/admin/users'
        },
        {
            label: 'Admins',
            icon: 'shield-check',
            to: '/admin/admins'
        }
    ])

    return { menuItems }
})
