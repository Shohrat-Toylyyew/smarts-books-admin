<script setup lang="ts">
import Icon from './icon/Icon.vue'

const { locale, locales, setLocale } = useI18n()
const isOpen = ref(false)
const dropdownRef = ref(null)

// Automatically close dropdown when clicking outside
onClickOutside(dropdownRef, () => {
    isOpen.value = false
})

const currentLocaleName = computed(() => {
    const current = locales.value.find((l) => typeof l === 'object' && l.code === locale.value)
    return typeof current === 'object' ? current.name : locale.value
})

const selectLocale = (code: typeof locale.value) => {
    setLocale(code)
    isOpen.value = false
}
</script>

<template>
    <div class="relative flex justify-between items-center" ref="dropdownRef">
        <span class="font-medium text-gray-500 dark:text-gray-400 text-xs">
            {{ $t('language') || 'Language' }}
        </span>

        <div class="relative">
            <!-- Trigger Button -->
            <button
                type="button"
                @click="isOpen = !isOpen"
                class="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-800 px-2.5 py-1.5 border border-gray-200 dark:border-gray-700 rounded-md font-medium text-gray-700 dark:text-gray-200 text-xs capitalize transition-colors"
            >
                <!-- Globe / Language SVG Icon -->
                <Icon class="text-gray-500 dark:text-gray-400" :size="14" name="language" />
                <span>{{ currentLocaleName }}</span>
                <!-- Chevron Icon -->
                <Icon name="chevronDown" :class="{ 'rotate-180': isOpen }" :size="12" />
            </button>

            <!-- Dropdown Menu (opens upwards since it's at the bottom of the sidebar) -->
            <Transition
                enter-active-class="transition ease-out duration-100"
                enter-from-class="transform opacity-0 scale-95"
                enter-to-class="transform opacity-100 scale-100"
                leave-active-class="transition ease-in duration-75"
                leave-from-class="transform opacity-100 scale-100"
                leave-to-class="transform opacity-0 scale-95"
            >
                <div
                    v-if="isOpen"
                    class="right-0 bottom-full z-50 absolute bg-white dark:bg-gray-900 shadow-lg mb-1.5 py-1 border border-gray-200 dark:border-gray-800 rounded-md w-36 overflow-hidden"
                >
                    <button
                        v-for="l in locales"
                        :key="typeof l === 'object' ? l.code : l"
                        type="button"
                        @click="selectLocale(typeof l === 'object' ? l.code : l)"
                        class="flex justify-between items-center px-3 py-2 w-full text-xs text-left transition-colors"
                        :class="[
                            locale === (typeof l === 'object' ? l.code : l)
                                ? 'bg-gray-100 dark:bg-gray-800 font-semibold text-gray-900 dark:text-white'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                        ]"
                    >
                        <span>{{ typeof l === 'object' ? l.name : l }}</span>
                        <span
                            v-if="locale === (typeof l === 'object' ? l.code : l)"
                            class="bg-emerald-500 rounded-full w-1.5 h-1.5"
                        ></span>
                    </button>
                </div>
            </Transition>
        </div>
    </div>
</template>
