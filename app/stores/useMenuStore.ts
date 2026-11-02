import { defineStore } from 'pinia'
import type { MenuItem } from '~/types/Menu'

export const useMenuStore = defineStore('menu', () => {
    const menuItems = ref<MenuItem[]>([
        {
            label: 'Dashboard',
            icon: 'dashboard',
            to: '/dashboard'
        },
        {
            label: 'Catalog',
            icon: 'catalog',
            children: [
                { label: 'Books', icon: 'book-open', to: '/books' },
                { label: 'Authors', icon: 'pen-line', to: '/authors' },
                { label: 'Series', icon: 'library', to: '/series' },
                { label: 'Genres', icon: 'tags', to: '/genres' }
            ]
        },
        {
            label: 'Files',
            icon: 'file-text',
            to: '/book-files'
        },

        {
            label: 'Users',
            icon: 'users',
            to: '/users'
        },
        {
            label: 'Admins',
            icon: 'shield-check',
            to: '/admins'
        }
    ])

    return { menuItems }
})
