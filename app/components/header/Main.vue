<script lang="ts" setup>
import UiButton from '~/UI/UiButton.vue'
import SearchField from '~/UI/SearchField.vue'
import Tabs from '~/components/Tabs.vue'

const {
  searchQuery,
  searchPlaceholder,
  createButtonText,
  showCreateButton,
  createButtonAction,
  onTabChange
} = useHeaderState()

const tabs = useState<{ label: string; value: string | boolean }[]>('header-tabs', () => [])
const activeTab = useState<string | boolean | null>('header-active-tab', () => null)

const handleTabChange = (val: string | boolean): void => {
  activeTab.value = val
  onTabChange.value(val)
}
</script>

<template>
  <div
    class="z-50 flex justify-between items-center gap-3 bg-white/40 shadow-blue-200/50 shadow-xl backdrop-blur-lg px-4 py-3 border-white/60 rounded-2xl w-full h-15"
  >
    <!-- Left side: Tabs or Search -->
    <div class="flex items-center gap-3 min-w-0">
      <div v-if="tabs.length" class="shrink-0">
        <Tabs
          v-if="tabs"
          :tabs="tabs"
          :model-value="activeTab"
          @update:model-value="handleTabChange"
        />
      </div>
      <div class="w-72 shrink-0">
        <SearchField v-model="searchQuery" :placeholder="searchPlaceholder" />
      </div>
    </div>

    <!-- Dynamic Action Button & Profile -->
    <div class="flex items-center gap-3 shrink-0">
      <UiButton
        v-if="showCreateButton"
        type="button"
        variant="primary-blue"
        :title="createButtonText"
        @click="createButtonAction()"
      />
      <Profile />
    </div>
  </div>
</template>

<style scoped></style>
