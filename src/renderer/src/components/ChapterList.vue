<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import CharacterList from './CharacterList.vue'

const props = defineProps({
  work: { type: Object, default: null },
  activeNo: { type: Number, default: 0 },
  editingNo: { type: Number, default: 0 },
  characters: { type: Array, default: () => [] },
  editingCharacterId: { type: String, default: '' }
})
const emit = defineEmits([
  'select',
  'add',
  'jump-latest',
  'context',
  'commit-title',
  'cancel-edit',
  'add-character',
  'context-character',
  'commit-character',
  'cancel-character'
])

const tab = ref('chapters')
const searching = ref(false)
const keyword = ref('')
const draft = ref('')
const scrollRef = ref(null)

watch(
  () => props.editingNo,
  (no) => {
    if (!no) return
    const ch = (props.work?.volumes ?? []).flatMap((v) => v.chapters).find((c) => c.no === no)
    draft.value = ch?.title ?? ''
  },
  { immediate: true }
)

function switchTab(next) {
  tab.value = next
  searching.value = false
}

const volumes = computed(() => {
  const list = props.work?.volumes ?? []
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return list
  return list
    .map((v) => ({
      ...v,
      chapters: v.chapters.filter((c) => `${c.no} ${c.title}`.toLowerCase().includes(kw))
    }))
    .filter((v) => v.chapters.length)
})

function commit(no) {
  const title = draft.value.trim() || '未命名章节'
  emit('commit-title', no, title)
}

// 选中章节变化时滚入可视区
watch(
  () => props.activeNo,
  async () => {
    await nextTick()
    scrollRef.value?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }
)
</script>

<template>
  <nav class="flex w-56 shrink-0 flex-col border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
    <!-- 页签 + 工具 -->
    <div class="flex h-9 shrink-0 items-center gap-1 border-b border-neutral-100 px-2 dark:border-neutral-800">
      <div class="flex items-center gap-0.5">
        <button
          type="button"
          class="flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] transition"
          :class="
            tab === 'chapters'
              ? 'bg-neutral-100 font-semibold text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100'
              : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200'
          "
          @click="switchTab('chapters')"
        >
          目录
          <span class="font-medium text-neutral-400 dark:text-neutral-500">{{ work?.total ?? 0 }}</span>
        </button>
        <button
          type="button"
          class="flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] transition"
          :class="
            tab === 'characters'
              ? 'bg-neutral-100 font-semibold text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100'
              : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200'
          "
          @click="switchTab('characters')"
        >
          角色
          <span class="font-medium text-neutral-400 dark:text-neutral-500">{{ characters.length }}</span>
        </button>
      </div>

      <div class="ml-auto flex h-9 items-center gap-0.5">
        <template v-if="tab === 'chapters'">
          <input
            v-if="searching"
            v-model="keyword"
            class="h-6 w-20 rounded border border-neutral-200 bg-neutral-50 px-1.5 text-[11px] leading-6 outline-none focus:border-indigo-300 dark:border-neutral-700 dark:bg-neutral-800"
            placeholder="搜章节"
            @keyup.esc="searching = false; keyword = ''"
          />
          <button
            type="button"
            class="grid size-6 place-items-center rounded-md text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
            title="搜索章节"
            @click="searching = !searching"
          >
            <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
          <button
            type="button"
            class="grid size-6 place-items-center rounded-md text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
            title="新建章节"
            @click="$emit('add')"
          >
            <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </template>

        <button
          v-else
          type="button"
          class="grid size-6 place-items-center rounded-md text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
          title="添加角色"
          @click="$emit('add-character')"
        >
          <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 章节 -->
    <div v-show="tab === 'chapters'" ref="scrollRef" class="scroll-thin min-h-0 flex-1 overflow-y-auto p-1.5">
      <!-- 跳到最新章节：放在列表最前，长目录也不用滚到底 -->
      <button
        type="button"
        class="mb-1.5 flex h-7 w-full items-center justify-center gap-1 rounded-md border border-dashed border-neutral-200 text-[11.5px] text-neutral-500 transition hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-700 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        @click="$emit('jump-latest')"
      >
        <svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
        跳到最新章节
      </button>

      <template v-for="vol in volumes" :key="vol.title">
        <div class="flex items-center gap-1 px-2 pb-1 pt-2.5 text-[10.5px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
          {{ vol.title }} <span class="font-medium normal-case tracking-normal">{{ vol.count }} 章</span>
        </div>

        <template v-for="ch in vol.chapters" :key="ch.no">
          <div
            v-if="ch.no === editingNo"
            class="flex h-8 items-center gap-2 rounded-md bg-indigo-50 px-2 dark:bg-indigo-500/15"
          >
            <span class="w-[52px] shrink-0 text-[10.5px] tabular-nums text-indigo-500 dark:text-indigo-400">第 {{ ch.no }} 章</span>
            <input
              v-focus
              v-model="draft"
              class="h-6 min-w-0 flex-1 rounded border border-indigo-300 bg-white px-1.5 text-xs text-neutral-800 outline-none dark:border-indigo-500 dark:bg-neutral-800 dark:text-neutral-100"
              placeholder="输入章节名，回车确认"
              @keyup.enter="commit(ch.no)"
              @keyup.esc="$emit('cancel-edit')"
              @blur="commit(ch.no)"
            />
          </div>

          <button
            v-else
            type="button"
            :data-active="ch.no === activeNo"
            class="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs transition"
            :class="
              ch.no === activeNo
                ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
            "
            @click="$emit('select', ch.no)"
            @contextmenu.prevent="$emit('context', { chapter: ch, x: $event.clientX, y: $event.clientY })"
          >
            <span
              class="w-[52px] shrink-0 text-[10.5px] tabular-nums"
              :class="ch.no === activeNo ? 'text-indigo-500 dark:text-indigo-400' : 'text-neutral-400 dark:text-neutral-500'"
            >
              第 {{ ch.no }} 章
            </span>
            <span class="min-w-0 flex-1 truncate">{{ ch.title || '未命名章节' }}</span>
            <span
              v-if="ch.no === activeNo"
              class="rounded bg-indigo-100 px-1 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-300"
            >
              当前
            </span>
            <span v-else class="text-[10px] tabular-nums text-neutral-300 dark:text-neutral-600">
              {{ (ch.words ?? 0).toLocaleString() }}
            </span>
          </button>
        </template>
      </template>

      <p v-if="!volumes.length" class="px-2 py-3 text-[11px] text-neutral-400 dark:text-neutral-500">
        {{ keyword ? '没有匹配的章节' : '还没有章节，点右上 ＋ 新建' }}
      </p>
    </div>

    <!-- 角色 -->
    <CharacterList
      v-show="tab === 'characters'"
      :characters="characters"
      :editing-id="editingCharacterId"
      @context="$emit('context-character', $event)"
      @commit-name="(id, name) => $emit('commit-character', id, name)"
      @cancel-edit="$emit('cancel-character')"
    />
  </nav>
</template>
