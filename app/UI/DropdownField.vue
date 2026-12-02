<script lang="ts" setup>
import { useField } from 'vee-validate'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '~/UI/icon/Icon.vue'

interface OptionObject {
  label: string
  value: string | number
}

const props = defineProps<{
  name: string
  label?: string
  id?: string
  placeholder?: string
  width?: number
  multiple?: boolean
  searchable?: boolean
  options: (string | OptionObject)[]
}>()

const { value, errorMessage, handleBlur: validateBlur } = useField<string | number>(props.name)

const wrapperRef = ref<HTMLDivElement | null>(null)
const isOpen = ref(false)
const searchQuery = ref('')
const highlightedIndex = ref(-1)

const getOptionValue = (opt: string | OptionObject) => (typeof opt === 'object' ? opt.value : opt)

const getOptionLabel = (opt: string | OptionObject) => (typeof opt === 'object' ? opt.label : opt)

const fieldValue = computed(() => value.value ?? '')

const selectedValues = computed(() => {
  const v = fieldValue.value
  if (v === '' || v == null) return []
  return props.multiple && Array.isArray(v) ? v : [v]
})

const selectedOptions = computed(() =>
  props.options.filter((opt) => selectedValues.value.includes(getOptionValue(opt)))
)

const filteredOptions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return props.options
  return props.options.filter((opt) => getOptionLabel(opt).toLowerCase().includes(q))
})

const isSelected = (opt: string | OptionObject) =>
  selectedValues.value.includes(getOptionValue(opt))

const setFieldValue = (next: (string | number)[] | string | number) => {
  value.value = next as unknown as string | number
}

const toggleOption = (opt: string | OptionObject) => {
  const val = getOptionValue(opt)
  if (props.multiple) {
    const next = [...selectedValues.value]
    if (next.includes(val)) {
      next.splice(next.indexOf(val), 1)
    } else {
      next.push(val)
    }
    setFieldValue(next)
  } else {
    setFieldValue(isSelected(opt) ? '' : val)
    close()
  }
}

const removeOption = (opt: string | OptionObject, e: Event) => {
  e.stopPropagation()
  const next = selectedValues.value.filter((v) => v !== getOptionValue(opt))
  setFieldValue(next)
}

const open = () => {
  isOpen.value = true
  highlightedIndex.value = -1
}

const close = () => {
  isOpen.value = false
}

const toggleDropdown = () => (isOpen.value ? close() : open())

const handleTriggerKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    toggleDropdown()
  }
  if (e.key === 'Escape') close()
}

const handlePanelKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    e.preventDefault()
    close()
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    highlightedIndex.value = Math.min(highlightedIndex.value + 1, filteredOptions.value.length - 1)
    return
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    highlightedIndex.value = Math.max(highlightedIndex.value - 1, -1)
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    const opt = filteredOptions.value[highlightedIndex.value]
    if (opt) toggleOption(opt)
  }
}

const handleOptionMouseEnter = (idx: number) => {
  highlightedIndex.value = idx
}

const handleClickOutside = (e: MouseEvent) => {
  if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
    close()
  }
}

onMounted(() => document.addEventListener('mousedown', handleClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', handleClickOutside))

const styles = computed(() => {
  if (props.width) return { width: `${props.width}px` }
  return undefined
})
</script>

<template>
  <div ref="wrapperRef" :style="styles" class="flex flex-col gap-1 w-full">
    <label v-if="label" :for="id" class="text-[12px] text-gray-500">{{ label }}</label>

    <div class="relative w-full">
      <div
        :id="id"
        tabindex="0"
        role="combobox"
        :aria-expanded="isOpen"
        aria-haspopup="listbox"
        class="flex justify-between items-center gap-2 bg-white/50 px-3 py-2 border focus:border-blue-500 rounded-md outline-blue-700 focus:ring-1 focus:ring-blue-500 w-full min-h-9.5 cursor-pointer"
        :class="
          errorMessage
            ? 'border-red-500'
            : isOpen || selectedValues.length > 0
              ? 'border-blue-500'
              : 'border-gray-300'
        "
        @click="toggleDropdown"
        @blur="validateBlur"
        @keydown="handleTriggerKeydown"
      >
        <!-- Multiple: selected values shown as removable chips -->
        <div v-if="props.multiple" class="flex flex-wrap gap-1.5 min-w-0">
          <span
            v-for="opt in selectedOptions"
            :key="getOptionValue(opt)"
            class="flex items-center gap-1.5 bg-blue-50 px-2 py-0.5 border border-blue-200 rounded text-[12px] text-blue-700"
          >
            {{ getOptionLabel(opt) }}
            <button
              type="button"
              class="hover:bg-blue-200 ml-1 p-px rounded focus:outline-none text-blue-600"
              @click="removeOption(opt, $event)"
            >
              <Icon name="close" :size="12" />
            </button>
          </span>
          <span v-if="selectedValues.length === 0" class="flex-1 min-w-0 text-[13px] text-gray-400">
            {{ placeholder || 'Select options' }}
          </span>
        </div>

        <!-- Single: selected label or placeholder -->
        <span
          v-if="!props.multiple"
          class="flex-1 min-w-0 truncate"
          :class="selectedValues.length ? 'text-gray-800' : 'text-gray-400'"
        >
          {{
            selectedValues.length
              ? getOptionLabel(selectedOptions[0] as string | OptionObject)
              : placeholder || 'Select an option'
          }}
        </span>

        <div
          class="flex items-center text-gray-500 transition-transform duration-200 pointer-events-none shrink-0"
          :class="{ 'rotate-180': isOpen }"
        >
          <Icon name="chevron-down" :size="16" />
        </div>
      </div>

      <!-- Dropdown panel (hidden by default — no more textarea look) -->
      <div
        v-if="isOpen"
        tabindex="0"
        role="listbox"
        class="z-50 absolute bg-white shadow-lg mt-1 border border-gray-200 rounded-md focus:outline-none w-full max-h-64 overflow-y-auto"
        @keydown="handlePanelKeydown"
      >
        <div v-if="props.searchable !== false" class="relative px-3 py-2 border-gray-100 border-b">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search options"
            class="px-2 py-1.5 border focus:border-blue-500 rounded-md outline-none focus:ring-1 focus:ring-blue-500 w-full text-sm"
            @keydown.escape.stop="close"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="top-3 right-3 absolute text-gray-400 hover:text-gray-600"
            @click.stop="searchQuery = ''"
          >
            <Icon name="close" :size="14" />
          </button>
        </div>

        <div v-if="filteredOptions.length === 0" class="px-3 py-2 text-gray-500 text-sm">
          {{ searchQuery ? 'No matching options' : 'No options available' }}
        </div>

        <ul class="py-1">
          <li
            v-for="(opt, idx) in filteredOptions"
            :key="getOptionValue(opt)"
            role="option"
            :aria-selected="isSelected(opt)"
            :class="[
              'px-3 py-2 text-sm cursor-pointer select-none block',
              isSelected(opt) ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700',
              highlightedIndex === idx ? 'bg-blue-100' : ''
            ]"
            @mouseenter="handleOptionMouseEnter(idx)"
            @mousedown.prevent="toggleOption(opt)"
          >
            <div class="flex justify-between items-center">
              <span class="truncate">{{ getOptionLabel(opt) }}</span>
              <span
                v-if="props.multiple"
                class="ml-2 text-[11px]"
                :class="isSelected(opt) ? 'text-blue-600' : 'text-gray-400'"
              >
                <Icon v-if="isSelected(opt)" name="close" :size="14" />
              </span>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <span v-if="errorMessage" class="text-[11px] text-red-500">{{ errorMessage }}</span>
  </div>
</template>

<style scoped></style>
