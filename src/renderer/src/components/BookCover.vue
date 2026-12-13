<script setup>
const props = defineProps({
  work: { type: Object, required: true },
  active: { type: Boolean, default: false },
  size: { type: String, default: 'lg' } // lg = 小说, sm = 随笔
})

defineEmits(['open', 'context'])

const isSm = () => props.size === 'sm'

/** 中文才竖排；英文/数字标题横排，否则会被拆成一列字母 */
const isVertical = () => /[\u4e00-\u9fa5]/.test(props.work.title ?? '')
</script>

<template>
  <button
    class="group block w-full text-left"
    type="button"
    @click="$emit('open', work)"
    @contextmenu.prevent="$emit('context', { work, x: $event.clientX, y: $event.clientY })"
  >
    <div
      class="relative flex items-center justify-center overflow-hidden rounded-md border border-black/5 shadow-sm transition hover:shadow-md dark:border-white/10"
      :class="[
        isSm() ? 'aspect-[3/4]' : 'aspect-[3/4.05]',
        work.color,
        active ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-indigo-400 dark:ring-offset-neutral-900' : ''
      ]"
    >
      <span
        v-if="!isSm() && work.genre"
        class="absolute left-2 top-2 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-medium text-white/90"
      >
        {{ work.genre }}
      </span>

      <span
        v-if="isVertical()"
        class="font-medium text-white [text-orientation:upright] [writing-mode:vertical-rl]"
        :class="isSm() ? 'text-[10px] tracking-[0.1em]' : 'text-[15px] tracking-[0.14em]'"
      >
        {{ work.title }}
      </span>
      <span
        v-else
        class="line-clamp-3 px-2 text-center font-medium leading-tight text-white"
        :class="isSm() ? 'text-[10px]' : 'text-[13px]'"
      >
        {{ work.title }}
      </span>

      <span
        class="absolute tabular-nums text-white/60"
        :class="isSm() ? 'bottom-1.5 left-1.5 text-[9px]' : 'bottom-2 left-2 text-[10px]'"
      >
        {{ isSm() ? (work.words ?? 0).toLocaleString() : work.done ? `完 · ${work.total} 章` : `${work.read ?? 0} / ${work.total ?? 0}` }}
      </span>
    </div>

    <div class="mt-2 flex items-center gap-1">
      <span
        class="truncate text-xs font-medium"
        :class="[
          isSm() ? 'text-[11px]' : '',
          active ? 'text-indigo-700 dark:text-indigo-300' : 'text-neutral-800 dark:text-neutral-200'
        ]"
      >
        {{ work.title }}
      </span>
      <span v-if="!isSm()" class="ml-auto shrink-0 text-neutral-300 dark:text-neutral-600">···</span>
    </div>
    <p
      class="mt-0.5 truncate text-neutral-400 dark:text-neutral-500"
      :class="[isSm() ? 'text-[10px]' : 'text-[11px]', active ? 'text-indigo-600 dark:text-indigo-400' : '']"
    >
      {{ work.meta }}
    </p>
  </button>
</template>
