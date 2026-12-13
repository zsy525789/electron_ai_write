<script setup>
import { ref, watch } from 'vue'
import AppModal from './AppModal.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  type: { type: String, default: 'novel' }
})
const emit = defineEmits(['close', 'create'])

const title = ref('')
const genre = ref('')

watch(
  () => props.open,
  (v) => {
    if (v) {
      title.value = ''
      genre.value = ''
    }
  }
)

function submit() {
  if (!title.value.trim()) return
  emit('create', { type: props.type, title: title.value, genre: genre.value })
  emit('close')
}
</script>

<template>
  <AppModal :open="open" :title="type === 'novel' ? '新建中长篇小说' : '新建随笔'" @close="$emit('close')">
    <div class="space-y-3">
      <label class="block">
        <span class="mb-1 block text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">标题</span>
        <input
          v-model="title"
          autofocus
          placeholder="例如：长夜将明"
          class="h-9 w-full rounded-lg border border-neutral-200 bg-white px-2.5 text-[13px] text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          @keyup.enter="submit"
        />
      </label>

      <label v-if="type === 'novel'" class="block">
        <span class="mb-1 block text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">题材</span>
        <input
          v-model="genre"
          placeholder="都市悬疑 / 奇幻 / 科幻…"
          class="h-9 w-full rounded-lg border border-neutral-200 bg-white px-2.5 text-[13px] text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          @keyup.enter="submit"
        />
      </label>

      <p class="text-[11px] leading-5 text-neutral-400 dark:text-neutral-500">
        {{ type === 'novel' ? '创建后会出现在「中长篇小说」分组，并自动打开最新章节。' : '随笔没有章节结构，打开即进入正文。' }}
      </p>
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
        class="h-8 rounded-lg bg-indigo-600 px-3 text-[12.5px] font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-40"
        :disabled="!title.trim()"
        @click="submit"
      >
        创建
      </button>
    </template>
  </AppModal>
</template>
