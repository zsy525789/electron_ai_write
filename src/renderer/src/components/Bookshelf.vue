<script setup>
import BookCover from './BookCover.vue'

defineProps({
  novels: { type: Array, default: () => [] },
  essays: { type: Array, default: () => [] },
  activeId: { type: String, default: '' },
  collapsed: { type: Object, default: () => ({ novel: false, essay: false }) },
  searching: { type: Boolean, default: false }
})
defineEmits(['open', 'create', 'toggle-group', 'context'])
</script>

<template>
  <div class="scroll-thin min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-0">
    <!-- 中长篇小说：标题置顶 -->
    <div
      class="sticky top-0 z-20 -mx-1 flex items-center gap-1.5 border-t border-neutral-200 bg-white/95 px-1 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-500 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/95 dark:text-neutral-400"
    >
      <button type="button" class="flex items-center gap-1.5" @click="$emit('toggle-group', 'novel')">
        <svg
          class="size-3 text-neutral-400 transition-transform dark:text-neutral-500"
          :class="collapsed.novel ? '-rotate-90' : ''"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
        中长篇小说
      </button>
      <span class="font-medium normal-case tracking-normal text-neutral-400 dark:text-neutral-500">{{ novels.length }} 本</span>
      <button
        type="button"
        class="ml-auto grid size-5 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
        title="新建中长篇小说"
        @click="$emit('create', 'novel')"
      >
        <svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>

    <div v-show="!collapsed.novel" class="grid grid-cols-2 gap-3 pt-2">
      <BookCover
        v-for="n in novels"
        :key="n.id"
        :work="n"
        :active="n.id === activeId"
        size="lg"
        @open="$emit('open', $event)"
        @context="$emit('context', $event)"
      />
      <p v-if="!novels.length" class="col-span-2 py-3 text-[11.5px] text-neutral-400 dark:text-neutral-500">
        {{ searching ? '没有匹配的小说' : '还没有小说，点上方 ＋ 新建' }}
      </p>
    </div>

    <!-- 随笔 -->
    <div class="mt-4 pt-1">
      <div
        class="sticky top-0 z-20 -mx-1 flex items-center gap-1.5 border-t border-neutral-200 bg-white/95 px-1 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-500 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/95 dark:text-neutral-400"
      >
        <button type="button" class="flex items-center gap-1.5" @click="$emit('toggle-group', 'essay')">
          <svg
            class="size-3 text-neutral-400 transition-transform dark:text-neutral-500"
            :class="collapsed.essay ? '-rotate-90' : ''"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
          随笔
        </button>
        <span class="font-medium normal-case tracking-normal text-neutral-400 dark:text-neutral-500">{{ essays.length }} 篇</span>
        <button
          type="button"
          class="ml-auto grid size-5 place-items-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
          title="新建随笔"
          @click="$emit('create', 'essay')"
        >
          <svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      <div v-show="!collapsed.essay" class="grid grid-cols-3 gap-2.5 pt-2">
        <BookCover
          v-for="e in essays"
          :key="e.id"
          :work="e"
          :active="e.id === activeId"
          size="sm"
          @open="$emit('open', $event)"
          @context="$emit('context', $event)"
        />
        <p v-if="!essays.length" class="col-span-3 py-3 text-[11.5px] text-neutral-400 dark:text-neutral-500">
          {{ searching ? '没有匹配的随笔' : '还没有随笔，点上方 ＋ 新建' }}
        </p>
      </div>
    </div>
  </div>
</template>
