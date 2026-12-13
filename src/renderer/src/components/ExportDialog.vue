<script setup>
import { computed, ref } from 'vue'
import AppModal from './AppModal.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  work: { type: Object, default: null },
  chapter: { type: Object, default: null },
  getContent: { type: Function, default: () => '' }
})
const emit = defineEmits(['close', 'done'])

const format = ref('txt')

function htmlToText(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const blocks = []
  doc.body.childNodes.forEach((node) => {
    const text = node.textContent?.trim()
    if (text) blocks.push(text)
  })
  return blocks.join('\n\n')
}

function htmlToMarkdown(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const out = []
  doc.body.childNodes.forEach((node) => {
    const tag = node.nodeName.toLowerCase()
    const text = node.textContent?.trim()
    if (!text) return
    if (tag === 'h1') out.push(`# ${text}`)
    else if (tag === 'h2') out.push(`## ${text}`)
    else if (tag === 'blockquote') out.push(`> ${text}`)
    else if (tag === 'li') out.push(`- ${text}`)
    else out.push(text)
  })
  return out.join('\n\n')
}

const filename = computed(() => {
  const base = props.work?.title ?? '未命名'
  const ch = props.chapter?.no ? `-第${props.chapter.no}章` : ''
  return `${base}${ch}.${format.value}`
})

async function doExport() {
  const html = props.getContent() ?? ''
  const content = format.value === 'txt' ? htmlToText(html) : htmlToMarkdown(html)

  if (window.desktop?.saveFile) {
    const res = await window.desktop.saveFile({ defaultPath: filename.value, content })
    if (!res?.canceled) emit('done', res.filePath)
    return
  }

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.value
  a.click()
  URL.revokeObjectURL(url)
  emit('done', filename.value)
}
</script>

<template>
  <AppModal :open="open" title="导出" width="max-w-sm" @close="$emit('close')">
    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <span class="text-[12.5px] text-neutral-600 dark:text-neutral-300">格式</span>
        <div class="flex gap-0.5 rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-800">
          <button
            v-for="f in [{ k: 'txt', l: '纯文本' }, { k: 'md', l: 'Markdown' }]"
            :key="f.k"
            type="button"
            class="h-6 rounded-md px-2 text-[11.5px] transition"
            :class="
              format === f.k
                ? 'bg-white font-medium text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-neutral-50'
                : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400'
            "
            @click="format = f.k"
          >
            {{ f.l }}
          </button>
        </div>
      </div>

      <div class="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-800">
        <p class="text-[11px] text-neutral-400 dark:text-neutral-500">文件名</p>
        <p class="mt-0.5 truncate text-[12.5px] font-medium text-neutral-700 dark:text-neutral-200">{{ filename }}</p>
      </div>
    </div>

    <template #footer>
      <button
        type="button"
        class="h-8 rounded-lg border border-neutral-200 px-3 text-[12.5px] text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
        @click="$emit('close')"
      >
        取消
      </button>
      <button
        type="button"
        class="h-8 rounded-lg bg-indigo-600 px-3 text-[12.5px] font-medium text-white shadow-sm transition hover:bg-indigo-700"
        @click="doExport"
      >
        导出
      </button>
    </template>
  </AppModal>
</template>
