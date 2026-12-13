<script setup>
import AppModal from './AppModal.vue'
import ThemeToggle from './ThemeToggle.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  settings: { type: Object, required: true }
})
const emit = defineEmits(['close'])

const fontSizes = [14, 15, 16, 17, 18, 20].map((v) => ({ label: String(v), value: v }))
const lineHeights = [
  { label: '紧凑', value: 1.8 },
  { label: '标准', value: 2 },
  { label: '宽松', value: 2.2 }
]
</script>

<template>
  <AppModal :open="open" title="设置" width="max-w-sm" @close="$emit('close')">
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <span class="text-[12.5px] text-neutral-600 dark:text-neutral-300">主题</span>
        <ThemeToggle />
      </div>

      <div class="flex items-center justify-between">
        <span class="text-[12.5px] text-neutral-600 dark:text-neutral-300">正文字号</span>
        <div class="flex gap-0.5 rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800">
          <button
            v-for="o in fontSizes"
            :key="o.value"
            type="button"
            class="h-6 rounded-md px-2 text-[11.5px] transition"
            :class="
              settings.fontSize === o.value
                ? 'bg-white font-medium text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-neutral-50'
                : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400'
            "
            @click="settings.fontSize = o.value"
          >
            {{ o.label }}
          </button>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <span class="text-[12.5px] text-neutral-600 dark:text-neutral-300">行距</span>
        <div class="flex gap-0.5 rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800">
          <button
            v-for="o in lineHeights"
            :key="o.value"
            type="button"
            class="h-6 rounded-md px-2 text-[11.5px] transition"
            :class="
              settings.lineHeight === o.value
                ? 'bg-white font-medium text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-neutral-50'
                : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400'
            "
            @click="settings.lineHeight = o.value"
          >
            {{ o.label }}
          </button>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <span class="text-[12.5px] text-neutral-600 dark:text-neutral-300">正文字体</span>
        <div class="flex gap-0.5 rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800">
          <button
            v-for="o in [{ label: '衬线', value: 'serif' }, { label: '无衬线', value: 'sans' }]"
            :key="o.value"
            type="button"
            class="h-6 rounded-md px-2 text-[11.5px] transition"
            :class="
              settings.fontFamily === o.value
                ? 'bg-white font-medium text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-neutral-50'
                : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400'
            "
            @click="settings.fontFamily = o.value"
          >
            {{ o.label }}
          </button>
        </div>
      </div>
    </div>

    <template #footer>
      <button
        type="button"
        class="h-8 rounded-lg bg-indigo-600 px-3 text-[12.5px] font-medium text-white shadow-sm transition hover:bg-indigo-700"
        @click="$emit('close')"
      >
        完成
      </button>
    </template>
  </AppModal>
</template>
