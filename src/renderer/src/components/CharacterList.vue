<script setup>
import { nextTick, ref, watch } from 'vue'

const props = defineProps({
  characters: { type: Array, default: () => [] },
  editingId: { type: String, default: '' }
})
const emit = defineEmits(['context', 'commit-name', 'cancel-edit'])

const draft = ref('')
const scrollRef = ref(null)

watch(
  () => props.editingId,
  (id) => {
    if (!id) return
    draft.value = props.characters.find((c) => c.id === id)?.name ?? ''
  },
  { immediate: true }
)

function commit(id) {
  emit('commit-name', id, draft.value.trim() || '未命名角色')
}

watch(
  () => props.characters.length,
  async () => {
    await nextTick()
    scrollRef.value?.querySelector('[data-last="true"]')?.scrollIntoView({ block: 'nearest' })
  }
)
</script>

<template>
  <div ref="scrollRef" class="scroll-thin min-h-0 flex-1 overflow-y-auto p-1.5">
    <div
      v-if="!characters.length"
      class="px-2 py-3 text-[11px] leading-5 text-neutral-400 dark:text-neutral-500"
    >
      还没有角色，点右上 ＋ 添加
    </div>

    <template v-for="(c, i) in characters" :key="c.id">
      <div v-if="c.id === editingId" class="flex h-8 items-center gap-2 rounded-md bg-indigo-50 px-2 dark:bg-indigo-500/15">
        <span class="grid size-5 shrink-0 place-items-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-300">
          {{ (draft || '角').slice(0, 1) }}
        </span>
        <input
          v-focus
          v-model="draft"
          class="h-6 min-w-0 flex-1 rounded border border-indigo-300 bg-white px-1.5 text-xs text-neutral-800 outline-none dark:border-indigo-500 dark:bg-neutral-800 dark:text-neutral-100"
          placeholder="角色名，回车确认"
          @keyup.enter="commit(c.id)"
          @keyup.esc="$emit('cancel-edit')"
          @blur="commit(c.id)"
        />
      </div>

      <button
        v-else
        type="button"
        :data-last="i === characters.length - 1"
        class="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
        @contextmenu.prevent="$emit('context', { character: c, x: $event.clientX, y: $event.clientY })"
      >
        <span class="grid size-5 shrink-0 place-items-center rounded-full bg-neutral-100 text-[10px] font-semibold text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
          {{ c.name.slice(0, 1) }}
        </span>
        <span class="min-w-0 flex-1 truncate">{{ c.name }}</span>
      </button>
    </template>
  </div>
</template>
