<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { manuscript } from '../data/works'

const props = defineProps({
  chapter: { type: Object, default: null },
  work: { type: Object, default: null },
  settings: { type: Object, required: true },
  view: { type: String, default: 'text' }
})
const emit = defineEmits(['update:view', 'update:body'])

const editor = ref(null)
const outlines = ref({})
const saved = ref('')

const defaultBody = computed(
  () =>
    `<p>${manuscript.paragraphs[0]}</p>` +
    `<p>${manuscript.paragraphs[1]}</p>` +
    `<blockquote>${manuscript.quote}</blockquote>` +
    `<p>${manuscript.paragraphs[2]}</p>`
)

const chapterKey = computed(() => `${props.work?.id ?? ''}-${props.chapter?.no ?? 0}`)
const isEmptyNovel = computed(() => props.work?.type === 'novel' && !props.chapter)
const isEssay = computed(() => props.work?.type === 'essay')

/** 内容标识：随笔看作品，小说看章节——切换时都要重载正文 */
const contentKey = computed(() => (isEssay.value ? props.work?.id : props.chapter?.no) ?? '')

/** 当前可编辑内容（随笔挂作品，小说挂章节） */
const currentBody = computed(() =>
  isEssay.value ? props.work?.body : props.chapter?.body
)

/** 当前字数（随笔用作品字数） */
const currentWords = computed(() =>
  isEssay.value ? (props.work?.words ?? 0) : (props.chapter?.words ?? 0)
)

/** 全书字数（实时：章节 words 由输入/导入/插入素材更新） */
const workWords = computed(() => {
  const work = props.work
  if (!work) return 0
  if (work.type === 'essay') return work.words ?? 0
  return (work.volumes ?? []).flatMap((v) => v.chapters).reduce((sum, c) => sum + (c.words ?? 0), 0)
})

/** 初始内容：只在进入/切换章节时写一次，输入过程中不变化，避免 Vue 重渲染清空 DOM */
const initialHtml = ref('')

function initialContent() {
  if (isEssay.value) return props.work?.body || '<p><br></p>'
  // 新建章节的 body 是 ''，属于“有正文但为空”，不能落到示例正文
  if (props.chapter?.body !== undefined) return props.chapter.body || '<p><br></p>'
  if (props.work?.id === 'n1' && props.chapter) return defaultBody.value
  return '<p><br></p>'
}

onMounted(() => {
  initialHtml.value = initialContent()
})

watch(contentKey, () => {
  initialHtml.value = initialContent()
  outlines.value[chapterKey.value] = outlines.value[chapterKey.value] ?? ''
})

// 外部改写正文（如插入素材）时同步到编辑器；正在输入时不动，避免抢光标
watch(currentBody, (v) => {
  if (!editor.value) return
  if (document.activeElement === editor.value) return
  const next = v ?? '<p><br></p>'
  if (editor.value.innerHTML !== next) editor.value.innerHTML = next
})
const outline = computed({
  get: () => outlines.value[chapterKey.value] ?? '',
  set: (v) => {
    outlines.value[chapterKey.value] = v
    touch()
  }
})

function touch() {
  saved.value = '已保存'
  window.clearTimeout(touch._t)
  touch._t = window.setTimeout(() => (saved.value = ''), 1200)
}

function onInput() {
  if (editor.value) emit('update:body', editor.value.innerHTML)
  touch()
}

/** 工具栏：全部作用于 contenteditable 的当前选区 */
function exec(cmd, value = null) {
  if (props.view !== 'text') return
  editor.value?.focus()
  document.execCommand(cmd, false, value)
  onInput()
}

function formatBlock(tag) {
  exec('formatBlock', tag)
}

defineExpose({ getHtml: () => editor.value?.innerHTML ?? '' })
</script>

<template>
  <div class="flex min-w-0 flex-1 flex-col">
    <!-- 工具栏 -->
    <div class="flex h-10 shrink-0 items-center gap-0.5 border-b border-neutral-200 bg-white px-3 dark:border-neutral-800 dark:bg-neutral-900">
      <button
        type="button"
        class="h-6 rounded-md px-2 text-[12.5px] transition"
        :class="view === 'text' ? 'bg-neutral-100 font-semibold text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100' : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'"
        @click="$emit('update:view', 'text')"
      >
        正文
      </button>
      <button
        type="button"
        class="h-6 rounded-md px-2 text-[12.5px] transition"
        :class="view === 'outline' ? 'bg-neutral-100 font-semibold text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100' : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'"
        @click="$emit('update:view', 'outline')"
      >
        大纲
      </button>
      <span class="mx-1.5 h-4 w-px bg-neutral-200 dark:bg-neutral-700"></span>

      <button type="button" class="grid size-6 place-items-center rounded-md text-[12.5px] font-bold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800" title="标题" @click="formatBlock('h2')">H1</button>
      <button type="button" class="grid size-6 place-items-center rounded-md text-[12.5px] font-bold text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800" title="加粗" @click="exec('bold')">B</button>
      <button type="button" class="grid size-6 place-items-center rounded-md text-[12.5px] italic text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800" title="斜体" @click="exec('italic')">I</button>
      <button type="button" class="grid size-6 place-items-center rounded-md text-[12.5px] underline text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800" title="下划线" @click="exec('underline')">U</button>
      <span class="mx-1.5 h-4 w-px bg-neutral-200 dark:bg-neutral-700"></span>
      <button type="button" class="grid size-6 place-items-center rounded-md text-[13px] text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800" title="引用" @click="formatBlock('blockquote')">“</button>
      <button type="button" class="grid size-6 place-items-center rounded-md text-[13px] text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800" title="无序列表" @click="exec('insertUnorderedList')">≡</button>
      <button type="button" class="grid size-6 place-items-center rounded-md text-[13px] text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800" title="有序列表" @click="exec('insertOrderedList')">☰</button>
      <span class="mx-1.5 h-4 w-px bg-neutral-200 dark:bg-neutral-700"></span>
      <button type="button" class="grid size-6 place-items-center rounded-md text-[11px] text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800" title="清除格式" @click="exec('removeFormat')">Tx</button>

      <span v-if="saved" class="ml-auto text-[11px] text-green-600 dark:text-green-400">{{ saved }}</span>
    </div>

    <!-- 正文 -->
    <div v-show="view === 'text'" class="scroll-thin min-h-0 flex-1 overflow-y-auto bg-neutral-50 dark:bg-neutral-950">
      <div class="mx-auto max-w-2xl px-6 py-9">
        <!-- 空书架 -->
        <div v-if="!work" class="flex min-h-[420px] flex-col items-center justify-center text-center">
          <div class="flex size-12 items-center justify-center rounded-xl border border-dashed border-neutral-300 text-neutral-300 dark:border-neutral-700 dark:text-neutral-600">
            <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10l2 2h6.5A1.5 1.5 0 0 1 20 7.5v10A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z" />
            </svg>
          </div>
          <p class="mt-3 text-[13px] text-neutral-500 dark:text-neutral-400">书架还是空的</p>
          <p class="mt-1 text-[11.5px] text-neutral-400 dark:text-neutral-500">
            点左上角「新建作品」开始写作，或「打开作品 / 导入」添加已有文件
          </p>
        </div>

        <template v-else>
          <h1 class="text-[23px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
            {{ work.title }}
          </h1>

        <div class="mt-2 flex flex-wrap items-center gap-2 text-[11.5px] text-neutral-400 dark:text-neutral-500">
          <span class="rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10.5px] font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
            {{ work?.type === 'essay' ? '随笔' : '中长篇小说' }}
          </span>
          <span v-if="work?.genre">{{ work.genre }}</span>
          <template v-if="chapter">
            <span class="h-2.5 w-px bg-neutral-300 dark:bg-neutral-700"></span>
            <span>第 {{ chapter.no }} 章</span>
          </template>
          <span class="h-2.5 w-px bg-neutral-300 dark:bg-neutral-700"></span>
          <span>{{ currentWords ? currentWords.toLocaleString() + ' 字' : '0 字' }}</span>
        </div>

        <h2
          v-if="chapter"
          class="mt-7 border-t border-neutral-200 pt-6 text-[17px] font-semibold text-neutral-800 dark:border-neutral-800 dark:text-neutral-200"
        >
          第 {{ chapter.no }} 章　{{ chapter.title || '未命名章节' }}
        </h2>

        <div
          v-if="isEmptyNovel"
          class="mt-6 rounded-lg border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700"
        >
          <p class="text-[13px] text-neutral-400 dark:text-neutral-500">这部作品还没有章节</p>
          <p class="mt-1 text-[11.5px] text-neutral-400 dark:text-neutral-600">点目录右上角的 ＋ 新建第一章</p>
        </div>

        <div
          v-else
          ref="editor"
          contenteditable="true"
          spellcheck="false"
          v-html="initialHtml"
          class="mt-4 min-h-[320px] rounded-lg text-neutral-700 outline-none focus:ring-0 dark:text-neutral-300
                 [&_blockquote]:my-5 [&_blockquote]:rounded-r-lg [&_blockquote]:border-l-2 [&_blockquote]:border-indigo-200 [&_blockquote]:bg-indigo-50/50 [&_blockquote]:py-3 [&_blockquote]:pl-4 [&_blockquote]:pr-4 [&_blockquote]:text-sm [&_blockquote]:text-neutral-600
                 [&_h2]:mt-6 [&_h2]:text-[17px] [&_h2]:font-semibold
                 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6
                 [&_p]:mt-4"
          :style="{
            fontSize: settings.fontSize + 'px',
            lineHeight: settings.lineHeight,
            fontFamily:
              settings.fontFamily === 'serif'
                                ? '\'Source Han Serif SC\', \'Songti SC\', SimSun, Georgia, serif'
                : undefined
          }"
          @input="onInput"
          @keyup="onInput"
        ></div>
        </template>
      </div>
    </div>

    <!-- 大纲 -->
    <div v-show="view === 'outline'" class="min-h-0 flex-1 overflow-y-auto bg-neutral-50 p-6 dark:bg-neutral-950">
      <div class="mx-auto max-w-2xl">
        <h2 class="text-[13px] font-semibold text-neutral-700 dark:text-neutral-300">{{ isEssay ? '大纲' : '本章大纲' }}</h2>
        <textarea
          v-model="outline"
          rows="14"
          placeholder="写下这一章的节拍：开端 / 转折 / 收束…"
          class="mt-3 w-full resize-none rounded-lg border border-neutral-200 bg-white p-3 text-[13px] leading-7 text-neutral-700 outline-none transition placeholder:text-neutral-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
        ></textarea>
      </div>
    </div>

    <!-- 状态栏 -->
    <div class="flex h-7 shrink-0 items-center justify-between border-t border-neutral-200 bg-white px-4 text-[11px] text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-500">
      <div class="flex items-center gap-3.5">
        <span v-if="!isEssay">第 {{ chapter?.no ?? 0 }} 章</span>
        <span v-if="!isEssay">本章 {{ currentWords.toLocaleString() }} 字</span>
        <span v-if="!isEssay">全本 {{ workWords.toLocaleString() }} 字</span>
        <template v-else>
          <span>随笔</span>
          <span>全文 {{ workWords.toLocaleString() }} 字</span>
        </template>
      </div>
      <div class="flex items-center gap-3.5">
        <span>自动保存已开启</span>
        <span>UTF-8</span>
        <span v-if="!isEssay" class="tabular-nums">第 {{ chapter?.no ?? 0 }} / {{ work?.total ?? 0 }} 章</span>
      </div>
    </div>
  </div>
</template>
