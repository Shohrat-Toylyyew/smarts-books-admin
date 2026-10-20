<script lang="ts" setup>
import { useAdminMenuStore } from '~/stores/admin/useAdminMenuStore'
import Icon from '~/UI/icon/Icon.vue'
import type { MenuItem } from '~/types/admin/Menu'

const adminMenuStore = useAdminMenuStore()
const { menuItems } = storeToRefs(adminMenuStore)

const route = useRoute()

/** Labels of currently expanded parent items. */
const openDropdowns = ref<Set<string>>(new Set())

/* --------------------------------------------------------------- helpers */
const normalizePath = (path: string): string => path.replace(/\/+$/, '') || '/'

const isActive = (to?: string): boolean => {
    if (!to) return false

    const current = normalizePath(route.path)
    const target = normalizePath(to)

    // Root should only match itself, otherwise `startsWith` matches everything.
    if (target === '/') return current === '/'

    return current === target || current.startsWith(`${target}/`)
}

const hasChildren = (item: MenuItem): boolean => !!item.children?.length

const isItemActive = (item: MenuItem): boolean => {
    if (item.children?.length) {
        return item.children.some((child) => isActive(child.to))
    }
    return isActive(item.to)
}

const isDropdownOpen = (label: string): boolean => openDropdowns.value.has(label)

const toggleDropdown = (label: string): void => {
    const set = openDropdowns.value
    set.has(label) ? set.delete(label) : set.add(label)
}

const localePath = useLocalePath()

const onParentClick = (item: MenuItem): void => {
    toggleDropdown(item.label)

    const firstChild = item.children?.[0]
    if (firstChild && !isActive(firstChild.to)) {
        navigateTo(localePath(firstChild.to))
    }
}

const dropdownId = (label: string): string => `submenu-${label.toLowerCase().replace(/\s+/g, '-')}`

/* ------------------------------------------------------------ reactivity */
watch(
    () => route.path,
    () => {
        for (const item of menuItems.value) {
            if (item.children?.some((child) => isActive(child.to))) {
                openDropdowns.value.add(item.label)
            }
        }
    },
    { immediate: true }
)
</script>

<template>
    <nav class="flex flex-col gap-1.5">
        <div v-for="item in menuItems" :key="item.label">
            <!-- Leaf item -->
            <NuxtLinkLocale
                v-if="!hasChildren(item)"
                :to="item.to"
                class="relative flex items-center gap-3 px-3.5 py-2.5 border border-transparent rounded-xl overflow-hidden font-medium transition duration-200 ease-in-out cursor-pointer"
                :class="
                    isItemActive(item)
                        ? 'border-blue-300/90 bg-white/90 font-semibold text-blue-950 shadow-[0_2px_12px_rgb(147_197_253/0.45)]'
                        : 'text-blue-950/75 hover:border-blue-300/80 hover:bg-white/70 hover:text-blue-950 hover:shadow-[0_2px_10px_rgb(147_197_253/0.35)]'
                "
            >
                <span
                    class="top-[20%] bottom-[20%] left-0 absolute bg-linear-to-b from-blue-500 to-indigo-500 opacity-0 rounded-full w-0.75 scale-y-[0.4] transition duration-200 ease-in-out"
                    :class="isItemActive(item) && 'opacity-100 scale-y-100'"
                />
                <Icon :name="item.icon" :size="20" class="text-blue-500 shrink-0" />
                <span class="flex-1 leading-none">{{ item.label }}</span>
            </NuxtLinkLocale>

            <!-- Parent item -->
            <template v-else>
                <button
                    type="button"
                    class="relative flex items-center gap-3 px-3.5 py-2.5 border border-transparent rounded-xl w-full overflow-hidden font-medium text-left transition duration-200 ease-in-out cursor-pointer"
                    :class="
                        isItemActive(item)
                            ? 'border-blue-300/90 bg-white/90 font-semibold text-blue-950 shadow-[0_2px_12px_rgb(147_197_253/0.45)]'
                            : 'text-blue-950/75 hover:border-blue-300/80 hover:bg-white/70 hover:text-blue-950 hover:shadow-[0_2px_10px_rgb(147_197_253/0.35)]'
                    "
                    :aria-expanded="isDropdownOpen(item.label)"
                    :aria-controls="dropdownId(item.label)"
                    @click="onParentClick(item)"
                >
                    <span
                        class="top-[20%] bottom-[20%] left-0 absolute bg-linear-to-b from-blue-500 to-indigo-500 opacity-0 rounded-full w-0.75 scale-y-[0.4] transition duration-200 ease-in-out"
                        :class="isItemActive(item) && 'opacity-100 scale-y-100'"
                    />
                    <Icon :name="item.icon" :size="20" class="text-blue-500 shrink-0" />
                    <span class="flex-1 leading-none">{{ item.label }}</span>
                    <Icon
                        name="chevron-down"
                        :size="16"
                        class="text-blue-500 transition-transform duration-250 ease-in-out shrink-0"
                        :class="isDropdownOpen(item.label) && 'rotate-180'"
                    />
                </button>

                <div
                    :id="dropdownId(item.label)"
                    class="grid grid-rows-[0fr] transition-[grid-template-rows] duration-250 ease-in-out"
                    :class="isDropdownOpen(item.label) && 'grid-rows-[1fr]'"
                >
                    <div
                        class="flex flex-col gap-1 mt-1 ml-6 pl-3 border-blue-300/90 border-l overflow-hidden"
                    >
                        <NuxtLinkLocale
                            v-for="child in item.children"
                            :key="child.to"
                            :to="child.to"
                            class="flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-[13px] transition duration-200 ease-in-out"
                            :class="
                                isActive(child.to)
                                    ? 'bg-white/90 font-semibold text-blue-600 shadow-[0_1px_6px_rgb(147_197_253/0.4)]'
                                    : 'text-blue-950/65 hover:bg-white/70 hover:text-blue-950'
                            "
                        >
                            <span
                                class="bg-blue-300 rounded-full w-1.25 h-1.25 transition duration-200 ease-in-out shrink-0"
                                :class="
                                    isActive(child.to) &&
                                    'bg-blue-600 shadow-[0_0_0_3px_rgb(191_219_254/0.7)]'
                                "
                            />
                            <Icon
                                :name="child.icon"
                                :size="16"
                                class="text-blue-400 shrink-0"
                                :class="isActive(child.to) && 'text-blue-600'"
                            />
                            <span>{{ child.label }}</span>
                        </NuxtLinkLocale>
                    </div>
                </div>
            </template>
        </div>
    </nav>
</template>
