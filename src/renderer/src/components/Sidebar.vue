<script setup>
import { ref } from 'vue'
import Bookshelf from './Bookshelf.vue'

const props = defineProps({
  query: { type: String, default: '' },
  novels: { type: Array, default: () => [] },
  essays: { type: Array, default: () => [] },
  activeId: { type: String, default: '' },
  collapsed: { type: Object, default: () => ({ novel: false, essay: false }) }
})
const emit = defineEmits(['open', 'create', 'toggle-group', 'update:query', 'files', 'context', 'materials'])

const fileInput = ref(null)
const pendingKind = ref('work')

async function pickFile(kind) {
  pendingKind.value = kind
  try {
    if (window.desktop?.openFiles) {
      const res = await window.desktop.openFiles(kind)
      if (!res || res.canceled || !res.filePaths?.length) return

      if (!window.desktop.readFiles) {
        emit('files', { kind, files: [], error: '请重启应用以启用文件读取能力' })
        return
      }

      const files = await window.desktop.readFiles(res.filePaths)
      emit('files', { kind, files })
      return
    }
    // 浏览器预览环境：退回原生 input
    if (fileInput.value) {
      fileInput.value.accept = '.txt,.md,.markdown,.json,.docx,.pdf,.epub'
      fileInput.value.click()
    }
  } catch (err) {
    emit('files', { kind, files: [], error: `打开文件失败：${err?.message ?? err}` })
  }
}

async function onFileChange(e) {
  const list = Array.from(e.target.files ?? [])
  const files = []
  for (const f of list) {
    const textLike = /\.(txt|md|markdown|json)$/i.test(f.name)
    files.push({ name: f.name, content: textLike ? await f.text() : null })
  }
  if (files.length) emit('files', { kind: pendingKind.value, files })
  e.target.value = ''
}
</script>

<template>
  <aside class="flex h-full min-h-0 w-80 shrink-0 flex-col border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
    <input ref="fileInput" type="file" class="hidden" multiple @change="onFileChange" />

    <!-- 按钮区 -->
    <div class="shrink-0 p-3">
      <div class="relative">
        <button
          type="button"
          class="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 pr-9 text-[13px] font-medium text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          @click="$emit('create', 'novel')"
        >
          <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          新建作品
        </button>
        <button
          type="button"
          class="absolute inset-y-px right-px flex w-8 items-center justify-center rounded-r-lg border-l border-white/20 text-white/90 hover:bg-white/10"
          title="选择类型"
          @click="$emit('create', 'essay')"
        >
          <svg class="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      <div class="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          class="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white text-[13px] font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
          @click="pickFile('work')"
        >
          <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>
          打开作品
        </button>
        <button
          type="button"
          class="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white text-[13px] font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
          @click="pickFile('import')"
        >
          <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 16V4M7 9l5-5 5 5" />
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
          导入
        </button>
      </div>

      <div
        class="mt-3 flex h-8 items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 text-xs text-neutral-400 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-500 dark:focus-within:bg-neutral-800"
      >
        <svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          :value="query"
          class="min-w-0 w-full bg-transparent text-xs text-neutral-700 outline-none placeholder:text-neutral-400 dark:text-neutral-200 dark:placeholder:text-neutral-500"
          placeholder="搜索作品、章节"
          @input="$emit('update:query', $event.target.value)"
        />
        <button
          v-if="query"
          type="button"
          class="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
          title="清空"
          @click="$emit('update:query', '')"
        >
          ✕
        </button>
        <kbd v-else class="shrink-0 whitespace-nowrap rounded border border-neutral-200 bg-white px-1 text-[10px] leading-4 text-neutral-400 dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-500">Ctrl K</kbd>
      </div>
    </div>

    <Bookshelf
      :novels="novels"
      :essays="essays"
      :active-id="activeId"
      :collapsed="collapsed"
      :searching="!!query"
      @open="$emit('open', $event)"
      @create="$emit('create', $event)"
      @toggle-group="$emit('toggle-group', $event)"
      @context="$emit('context', $event)"
    />

    <div class="shrink-0 border-t border-neutral-200 p-2 dark:border-neutral-800">
      <button
        type="button"
        class="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] text-neutral-500 transition hover:bg-neutral-50 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        @click="$emit('materials')"
      >
        <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10l2 2h6.5A1.5 1.5 0 0 1 20 7.5v10A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z" />
          <path d="M8 12h8M8 15.5h5" />
        </svg>
        素材库
      </button>

      <button
        type="button"
        class="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] text-neutral-500 transition hover:bg-neutral-50 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
      >
        <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
        帮助与反馈
      </button>
    </div>
  </aside>
</template>
