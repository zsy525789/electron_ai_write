<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useAccent, applyAccent } from '../composables/useAccent'

const { accent, accents, setAccent } = useAccent()
const open = ref(false)
const root = ref(null)

function choose(key) {
  setAccent(key)
  open.value = false
}

function onDocClick(e) {
  if (open.value && root.value && !root.value.contains(e.target)) open.value = false
}

onMounted(() => {
  applyAccent(accent.value) // 兜底：确保首屏变量已写入
  document.addEventListener('mousedown', onDocClick)
})
onUnmounted(() => document.removeEventListener('mousedown', onDocClick))
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="grid size-7 place-items-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
      title="主题色"
      @click="open = !open"
    >
      <span class="size-3.5 rounded-full ring-1 ring-black/10 dark:ring-white/20" :style="{ background: accent.shades[600] }"></span>
    </button>

    <div
      v-if="open"
      class="absolute right-0 top-8 z-40 w-44 rounded-lg border border-neutral-200 bg-white p-2 shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
    >
      <p class="px-1 pb-1.5 text-[10.5px] font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">主题色</p>
      <div class="grid grid-cols-3 gap-1.5">
        <button
          v-for="a in accents"
          :key="a.key"
          type="button"
          class="flex h-8 items-center justify-center rounded-md border transition"
          :class="
            accent.key === a.key
              ? 'border-neutral-300 bg-neutral-50 dark:border-neutral-500 dark:bg-neutral-800'
              : 'border-transparent hover:bg-neutral-50 dark:hover:bg-neutral-800'
          "
          :title="a.label"
          @click="choose(a.key)"
        >
          <span class="size-4 rounded-full ring-1 ring-black/10 dark:ring-white/20" :style="{ background: a.shades[600] }"></span>
        </button>
      </div>
    </div>
  </div>
</template>
