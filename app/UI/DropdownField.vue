<script lang="ts" setup>
import { useField } from 'vee-validate'
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import Icon from '~/UI/icon/Icon.vue'

interface OptionObject {
  label: string
  value: string | number
}

type FieldVal = string | number | (string | number)[]

const props = defineProps<{
  name: string
  label?: string
  id?: string
  placeholder?: string
  width?: number
  multiple?: boolean
  searchable?: boolean
  disabled?: boolean
  modelValue?: FieldVal
  options: (string | OptionObject)[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: FieldVal): void
}>()

const {
  value: fieldValueRef,
  errorMessage,
  handleBlur: validateBlur
} = useField<FieldVal>(props.name)

const wrapperRef = ref<HTMLDivElement | null>(null)
const triggerRef = ref<HTMLDivElement | null>(null)
const panelRef = ref<HTMLDivElement | null>(null)
const searchInputRef = ref<HTMLInputElement | null>(null)
const isOpen = ref(false)
const searchQuery = ref('')
const highlightedIndex = ref(-1)
const panelStyle = ref<{ top: string; left: string; width: string }>({
  top: '-9999px',
  left: '-9999px',
  width: 'auto'
})

let rafId: number | null = null

const getOptionValue = (opt: string | OptionObject) => (typeof opt === 'object' ? opt.value : opt)

const getOptionLabel = (opt: string | OptionObject) => (typeof opt === 'object' ? opt.label : opt)

const currentVal = computed<FieldVal>(() => {
  if (props.modelValue !== undefined) return props.modelValue
  return fieldValueRef.value ?? ''
})

const selectedValues = computed<(string | number)[]>(() => {
  const v = currentVal.value
  if (v === '' || v == null) return []
  return props.multiple && Array.isArray(v) ? v : [v as string | number]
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

const setFieldValue = (next: FieldVal) => {
  fieldValueRef.value = next
  emit('update:modelValue', next)
}

const toggleOption = (opt: string | OptionObject) => {
  if (props.disabled) return
  const val = getOptionValue(opt)
  if (props.multiple) {
    const next = [...selectedValues.value]
    const idx = next.indexOf(val)
    if (idx !== -1) {
      next.splice(idx, 1)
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
  if (props.disabled) return
  const next = selectedValues.value.filter((v) => v !== getOptionValue(opt))
  setFieldValue(next)
}

const applyPositionNow = () => {
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  if (rect.width === 0 && rect.height === 0) return
  panelStyle.value = {
    top: `${rect.bottom + 4}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`
  }
}

const updatePanelPosition = async () => {
  applyPositionNow()
  await nextTick()
  applyPositionNow()
  if (rafId !== null) cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(() => {
    applyPositionNow()
    rafId = null
  })
}

const open = () => {
  if (props.disabled) return
  applyPositionNow()
  isOpen.value = true
  highlightedIndex.value = -1
  updatePanelPosition()
}

const close = () => {
  isOpen.value = false
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

const toggleDropdown = () => {
  if (props.disabled) return
  if (isOpen.value) {
    close()
  } else {
    open()
  }
}
watch(isOpen, async (opened) => {
  if (opened) {
    await updatePanelPosition()
    if (props.searchable !== false) {
      await nextTick()
      searchInputRef.value?.focus()
    }
    window.addEventListener('scroll', updatePanelPosition, true)
    window.addEventListener('resize', updatePanelPosition)
  } else {
    window.removeEventListener('scroll', updatePanelPosition, true)
    window.removeEventListener('resize', updatePanelPosition)
  }
})

const handleTriggerKeydown = (e: KeyboardEvent) => {
  if (props.disabled) return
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
  const target = e.target as Node
  const insideTrigger = wrapperRef.value?.contains(target) ?? false
  const insidePanel = panelRef.value?.contains(target) ?? false
  if (!insideTrigger && !insidePanel) {
    close()
  }
}

onMounted(() => document.addEventListener('mousedown', handleClickOutside))
onUnmounted(() => {
  document.removeEventListener('mousedown', handleClickOutside)
  window.removeEventListener('scroll', updatePanelPosition, true)
  window.removeEventListener('resize', updatePanelPosition)
  if (rafId !== null) cancelAnimationFrame(rafId)
})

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
        ref="triggerRef"
        :tabindex="disabled ? -1 : 0"
        role="combobox"
        :aria-expanded="isOpen"
        :aria-disabled="disabled"
        aria-haspopup="listbox"
        class="flex justify-between items-center gap-2 bg-white/50 px-3 py-2 border focus:border-blue-500 rounded-xl outline-blue-700 focus:ring-1 focus:ring-blue-500 w-full min-h-9.5"
        :class="[
          disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
          errorMessage
            ? 'border-red-500'
            : isOpen || selectedValues.length > 0
              ? 'border-blue-500'
              : 'border-gray-300'
        ]"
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
              :disabled="disabled"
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

      <!-- Teleported dropdown panel so modal overflow or stacking contexts never clip it -->
      <Teleport to="body">
        <div
          v-if="isOpen"
          ref="panelRef"
          :style="panelStyle"
          tabindex="0"
          role="listbox"
          class="z-9999 fixed bg-white shadow-lg border border-gray-200 rounded-md focus:outline-none max-h-64 overflow-y-auto"
          @keydown="handlePanelKeydown"
        >
          <div
            v-if="props.searchable !== false"
            class="relative px-3 py-2 border-gray-100 border-b"
          >
            <input
              ref="searchInputRef"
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
      </Teleport>
    </div>

    <span v-if="errorMessage" class="text-[11px] text-red-500">{{ errorMessage }}</span>
  </div>
</template>

<style scoped></style>
