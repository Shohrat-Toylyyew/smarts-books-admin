<script lang="ts" setup>
interface TabItem {
  label: string
  value: string | boolean
  disabled?: boolean
}

interface Props {
  tabs?: TabItem[]
  modelValue?: string | boolean | null
  variant?: 'pill' | 'underline'
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  tabs: () => [],
  modelValue: null,
  variant: 'pill',
  size: 'md'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | boolean): void
}>()

const isActive = (tab: TabItem): boolean => tab.value === props.modelValue

const handleTabClick = (tab: TabItem): void => {
  if (tab.disabled) return
  emit('update:modelValue', tab.value)
}

const tabClasses = (tab: TabItem): string => {
  const base =
    'flex items-center gap-2 min-w-[48px] justify-center px-3.5 py-1.5 text-xs font-medium rounded-xl transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent'

  if (props.variant === 'pill') {
    return [
      base,
      isActive(tab)
        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30 focus-visible:ring-blue-500'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-gray-400'
    ].join(' ')
  }

  // underline variant
  return [
    base,
    'py-2 px-0 rounded-none border-b-2 border-transparent',
    isActive(tab)
      ? 'text-blue-600 border-blue-600 focus-visible:ring-blue-500'
      : 'text-gray-500 hover:text-gray-700 hover:border-gray-200 focus-visible:ring-gray-400'
  ].join(' ')
}

const containerClasses = (): string => {
  if (props.variant === 'pill') {
    return 'inline-flex items-center gap-1 px-1 py-1 bg-gray-50 border border-gray-200 rounded-2xl'
  }
  return 'flex items-center gap-0 pb-1 border-b border-gray-100'
}
</script>

<template>
  <div class="w-full tabs-wrapper" role="tablist" aria-label="Status filter tabs">
    <div :class="containerClasses()">
      <button
        v-for="tab in props.tabs"
        :key="String(tab.value)"
        type="button"
        role="tab"
        :aria-selected="isActive(tab)"
        :aria-controls="`tab-panel-${String(tab.value)}`"
        :tabindex="isActive(tab) ? 0 : -1"
        :disabled="tab.disabled"
        :class="tabClasses(tab)"
        @click="handleTabClick(tab)"
        @keydown.enter.prevent="handleTabClick(tab)"
        @keydown.space.prevent="handleTabClick(tab)"
      >
        <span class="leading-none">{{ tab.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.tabs-wrapper {
  display: contents;
}
</style>
