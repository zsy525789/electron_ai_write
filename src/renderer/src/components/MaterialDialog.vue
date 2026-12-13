<script setup>
import { ref, watch } from 'vue'
import AppModal from './AppModal.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  materials: { type: Array, default: () => [] },
  canInsert: { type: Boolean, default: false }
})
const emit = defineEmits(['close', 'add', 'remove', 'insert'])

const title = ref('')
const content = ref('')
const query = ref('')

watch(
  () => props.open,
  (v) => {
    if (v) {
      title.value = ''
      content.value = ''
      query.value = ''
    }
  }
)

function add() {
  if (!title.value.trim() && !content.value.trim()) return
  emit('add', { title: title.value, content: content.value })
  title.value = ''
  content.value = ''
}

function visible(item) {
  const q = query.value.trim().toLowerCase()
  if (!q) return true
  return `${item.title} ${item.content}`.toLowerCase().includes(q)
}
</script>

<template>
  <AppModal :open="open" title="素材库" width="max-w-lg" @close="$emit('close')">
    <div class="space-y-3">
      <!-- 新增 -->
      <div class="rounded-lg border border-neutral-200 p-2.5 dark:border-neutral-700">
        <input
          v-model="title"
          placeholder="素材标题（如：码头的雾）"
          class="h-8 w-full rounded-md border border-neutral-200 bg-white px-2 text-[12.5px] outline-none placeholder:text-neutral-400 focus:border-indigo-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
        />
        <textarea
          v-model="content"
          rows="2"
          placeholder="内容：设定、场景描写、名句都能放这里"
          class="mt-2 w-full resize-none rounded-md border border-neutral-200 bg-white p-2 text-[12.5px] leading-6 outline-none placeholder:text-neutral-400 focus:border-indigo-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
        ></textarea>
        <div class="mt-2 flex justify-end">
          <button
            type="button"
            class="h-7 rounded-md bg-indigo-600 px-2.5 text-[12px] font-medium text-white transition hover:bg-indigo-700 disabled:opacity-40"
            :disabled="!title.trim() && !content.trim()"
            @click="add"
          >
            添加素材
          </button>
        </div>
      </div>

      <!-- 搜索 -->
      <input
        v-model="query"
        placeholder="搜索素材"
        class="h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2 text-[12px] outline-none placeholder:text-neutral-400 focus:border-indigo-300 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
      />

      <!-- 列表 -->
      <div class="max-h-72 space-y-1.5 overflow-y-auto scroll-thin pr-0.5">
        <div
          v-for="m in materials.filter(visible)"
          :key="m.id"
          class="group rounded-lg border border-neutral-200 p-2.5 dark:border-neutral-700"
        >
          <div class="flex items-start gap-2">
            <div class="min-w-0 flex-1">
              <p class="truncate text-[12.5px] font-medium text-neutral-800 dark:text-neutral-100">{{ m.title }}</p>
              <p class="mt-0.5 line-clamp-2 text-[11.5px] leading-5 text-neutral-500 dark:text-neutral-400">{{ m.content }}</p>
            </div>
            <div class="flex shrink-0 gap-1">
              <button
                type="button"
                class="h-6 rounded-md border border-neutral-200 px-1.5 text-[11px] text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                :disabled="!canInsert"
                :title="canInsert ? '插入到当前章节末尾' : '先打开一章再插入'"
                @click="$emit('insert', m)"
              >
                插入
              </button>
              <button
                type="button"
                class="h-6 rounded-md px-1.5 text-[11px] text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                @click="$emit('remove', m.id)"
              >
                删除
              </button>
            </div>
          </div>
        </div>

        <p v-if="!materials.length" class="py-6 text-center text-[11.5px] text-neutral-400 dark:text-neutral-500">
          素材库是空的，上面添加第一条
        </p>
        <p
          v-else-if="!materials.some(visible)"
          class="py-6 text-center text-[11.5px] text-neutral-400 dark:text-neutral-500"
        >
          没有匹配的素材
        </p>
      </div>
    </div>

    <template #footer>
      <span class="mr-auto text-[11px] text-neutral-400 dark:text-neutral-500">共 {{ materials.length }} 条</span>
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
