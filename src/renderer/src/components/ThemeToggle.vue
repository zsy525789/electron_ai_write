<script setup>
import { useTheme } from '../composables/useTheme'
const { mode, setMode } = useTheme()

const items = [
  { key: 'light', label: '浅色' },
  { key: 'dark', label: '深色' },
  { key: 'system', label: '跟随系统' }
]
</script>

<template>
  <div
    class="flex items-center gap-0.5 rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800"
    role="radiogroup"
    aria-label="主题"
  >
    <button
      v-for="it in items"
      :key="it.key"
      type="button"
      role="radio"
      :aria-checked="mode === it.key"
      :title="it.label"
      class="grid size-6 place-items-center rounded-md transition"
      :class="
        mode === it.key
          ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-neutral-50'
          : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200'
      "
      @click="setMode(it.key)"
    >
      <!-- 浅色 -->
      <svg
        v-if="it.key === 'light'"
        class="size-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <!-- 深色 -->
      <svg
        v-else-if="it.key === 'dark'"
        class="size-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <!-- 跟随系统 -->
      <svg
        v-else
        class="size-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="2.5" y="4" width="19" height="13" rx="2" />
        <path d="M8 20.5h8M12 17v3.5" />
      </svg>
    </button>
  </div>
</template>
