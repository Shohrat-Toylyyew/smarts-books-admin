import type { icons } from '~/UI/icon/icons'

export type IconName = keyof typeof icons

export interface MenuChildItem {
    label: string
    icon: IconName
    to: string
}

export interface MenuItem {
    label: string
    icon: IconName
    to?: string
    children?: MenuChildItem[]
}
