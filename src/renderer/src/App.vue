<script setup>
import { computed, reactive, ref } from 'vue'
import Sidebar from './components/Sidebar.vue'
import ChapterList from './components/ChapterList.vue'
import EditorPane from './components/EditorPane.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import ColorPicker from './components/ColorPicker.vue'
import NewWorkDialog from './components/NewWorkDialog.vue'
import SettingsDialog from './components/SettingsDialog.vue'
import ExportDialog from './components/ExportDialog.vue'
import ContextMenu from './components/ContextMenu.vue'
import AppModal from './components/AppModal.vue'
import MaterialDialog from './components/MaterialDialog.vue'
import { useLibrary } from './composables/useLibrary'

const lib = useLibrary()
const {
  novels,
  essays,
  query,
  filteredNovels,
  filteredEssays,
  activeWork,
  activeChapter,
  activeChapterNo,
  isNovel,
  sidebarCollapsed,
  collapsedGroups,
  materials,
  activeCharacters
} = lib

const isMac = window.desktop?.platform === 'darwin'

const editorRef = ref(null)
const view = ref('text')

const modal = ref(null)
const newType = ref('novel')
const toast = ref('')
const editingNo = ref(0)
const editingCharacterId = ref('')
let toastTimer = null

const menu = ref({ open: false, x: 0, y: 0, kind: '', payload: null })
/** 待确认删除的作品/章节/角色：非空时弹出确认框 */
const pendingDelete = ref(null)
const menuItems = computed(() => {
  if (menu.value.kind === 'work') return [{ key: 'delete-work', label: '删除作品', danger: true }]
  if (menu.value.kind === 'character') {
    return [
      { key: 'rename-character', label: '重命名角色' },
      { key: 'delete-character', label: '删除角色', danger: true }
    ]
  }
  return [
    { key: 'rename-chapter', label: '重命名章节' },
    { key: 'delete-chapter', label: '删除章节', danger: true }
  ]
})

const settings = reactive({ fontSize: 16, lineHeight: 2, fontFamily: 'serif' })

function notify(message) {
  toast.value = message
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (toast.value = ''), 2200)
}

function winControl(action) {
  window.desktop?.windowControl?.(action)
}

function openNew(type) {
  newType.value = type
  modal.value = 'new'
}

function onCreate(payload) {
  const work = lib.createWork(payload)
  notify(`已创建《${work.title}》`)
  view.value = 'text'
}

function onOpen(work) {
  lib.selectWork(work)
  view.value = 'text'
  editingNo.value = 0
}

function onFiles({ kind, files, error }) {
  if (error) {
    notify(error)
    return
  }

  let ok = 0
  const failures = []

  files.forEach((f) => {
    if (f.content == null) {
      failures.push(`${f.name}：${f.reason ?? '无法读取'}`)
      return
    }
    const work = lib.importWork(f.name, f.content)
    if (work) ok += 1
    else failures.push(`${f.name}：解析不出章节`)
  })

  const action = kind === 'work' ? '打开' : '导入'
  if (ok && !failures.length) {
    notify(`已${action} ${ok} 个文件`)
  } else if (ok) {
    notify(`已${action} ${ok} 个；${failures[0]}${failures.length > 1 ? ` 等 ${failures.length} 个失败` : ''}`)
  } else {
    notify(failures[0] ?? '没有可用的文件')
  }
}

function onAddChapter() {
  const ch = lib.addChapter()
  if (!ch) return
  editingNo.value = ch.no
  view.value = 'text'
  notify(`已新增第 ${ch.no} 章，输入章节名后回车`)
}

function onCommitTitle(no, title) {
  lib.renameChapter(no, title)
  editingNo.value = 0
}

function onWorkContext({ work, x, y }) {
  menu.value = { open: true, x, y, kind: 'work', payload: work }
}

function onChapterContext({ chapter, x, y }) {
  menu.value = { open: true, x, y, kind: 'chapter', payload: chapter }
}

function onCharacterContext({ character, x, y }) {
  menu.value = { open: true, x, y, kind: 'character', payload: character }
}

function onAddCharacter() {
  const c = lib.addCharacter('')
  if (!c) return
  editingCharacterId.value = c.id
  notify('输入角色名后回车')
}

function onCommitCharacter(id, name) {
  lib.renameCharacter(id, name)
  editingCharacterId.value = ''
}

function onAddMaterial(payload) {
  const m = lib.addMaterial(payload)
  notify(`已添加素材「${m.title}」`)
}

function onBodyUpdate(html) {
  if (activeWork.value?.type === 'essay') lib.setEssayBody(html)
  else lib.setChapterBody(activeChapterNo.value, html)
}

function onInsertMaterial(material) {
  if (!activeWork.value) {
    notify('先打开一部作品再插入')
    return
  }
  if (activeWork.value.type === 'novel' && !activeChapter.value) {
    notify('先打开一章再插入')
    return
  }
  const ok = lib.appendText(material.content)
  if (ok) notify(`已插入「${material.title}」`)
}

function onMenuSelect(key) {
  const m = menu.value
  menu.value = { ...m, open: false }

  if (key === 'delete-work') {
    // 二次确认：先弹框，确认后才真正删除
    pendingDelete.value = { kind: 'work', work: m.payload }
  } else if (key === 'rename-chapter') {
    editingNo.value = m.payload.no
  } else if (key === 'delete-chapter') {
    pendingDelete.value = { kind: 'chapter', chapter: m.payload }
  } else if (key === 'rename-character') {
    editingCharacterId.value = m.payload.id
  } else if (key === 'delete-character') {
    pendingDelete.value = { kind: 'character', character: m.payload }
  }
}

function onExportDone(path) {
  modal.value = null
  notify(`已导出到 ${path}`)
}

function confirmDelete() {
  const p = pendingDelete.value
  if (!p) return
  pendingDelete.value = null

  if (p.kind === 'work') {
    lib.removeWork(p.work)
    notify(`已删除《${p.work.title}》`)
  } else if (p.kind === 'chapter') {
    lib.deleteChapter(p.chapter.no)
    notify(`已删除第 ${p.chapter.no} 章`)
  } else {
    lib.deleteCharacter(p.character.id)
    notify(`已删除角色「${p.character.name}」`)
  }
}

const pendingLabel = computed(() => {
  const p = pendingDelete.value
  if (!p) return ''
  if (p.kind === 'work') return `《${p.work.title}》`
  if (p.kind === 'chapter') return `第 ${p.chapter.no} 章「${p.chapter.title || '未命名章节'}」`
  return `角色「${p.character.name}」`
})

const pendingHint = computed(() => {
  const kind = pendingDelete.value?.kind
  if (kind === 'work') return '该作品的章节与正文会一并删除，操作不可撤销。'
  if (kind === 'chapter') return '本章正文会一并删除，操作不可撤销。'
  return '该角色会从角色列表中移除，操作不可撤销。'
})

const pendingDialogTitle = computed(() => {
  const kind = pendingDelete.value?.kind
  return kind === 'work' ? '删除作品' : kind === 'chapter' ? '删除章节' : '删除角色'
})

const exportContent = () => editorRef.value?.getHtml?.() ?? ''
</script>

<template>
  <div class="flex h-full flex-col" @keydown.esc="menu.open = false">
    <!-- 标题栏：整条可拖动窗口 -->
    <header
      class="flex h-10 shrink-0 items-center justify-between border-b border-neutral-200 bg-white pr-2 dark:border-neutral-800 dark:bg-neutral-900 [-webkit-app-region:drag]"
      :class="isMac ? 'pl-20' : 'pl-4'"
    >
      <div class="flex items-center gap-2">
        <div class="flex size-[18px] items-center justify-center rounded-[5px] bg-indigo-600 text-[10px] font-bold text-white">G</div>
        <span class="text-[12.5px] font-semibold">go write</span>
        <span class="rounded-full border border-neutral-200 bg-neutral-100 px-1.5 py-px text-[10.5px] text-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">v0.1.0</span>
      </div>

      <!-- macOS 用原生红绿灯，其余平台自绘 -->
      <div v-if="!isMac" class="flex gap-0.5 [-webkit-app-region:no-drag]">
        <button
          type="button"
          class="flex h-7 w-9 items-center justify-center rounded-md text-[13px] text-neutral-500 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          title="最小化"
          @click="winControl('minimize')"
        >
          <svg class="size-3" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14" /></svg>
        </button>
        <button
          type="button"
          class="flex h-7 w-9 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          title="最大化 / 还原"
          @click="winControl('toggle-maximize')"
        >
          <svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="5" width="14" height="14" rx="1.5" /></svg>
        </button>
        <button
          type="button"
          class="flex h-7 w-9 items-center justify-center rounded-md text-neutral-500 transition hover:bg-red-600 hover:text-white dark:text-neutral-400"
          title="关闭"
          @click="winControl('close')"
        >
          <svg class="size-3" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </header>

    <div class="flex min-h-0 flex-1">
      <!-- 左侧栏：可收缩 -->
      <div
        class="shrink-0 overflow-hidden transition-[width] duration-200 ease-out"
        :class="sidebarCollapsed ? 'w-0 border-r-0' : 'w-80 border-r border-neutral-200 dark:border-neutral-800'"
      >
        <Sidebar
          class="w-80"
          :query="query"
          :novels="filteredNovels"
          :essays="filteredEssays"
          :active-id="activeWork?.id ?? ''"
          :collapsed="collapsedGroups"
          @update:query="query = $event"
          @open="onOpen"
          @create="openNew"
          @toggle-group="lib.toggleGroup"
          @context="onWorkContext"
          @files="onFiles"
          @materials="modal = 'materials'"
        />
      </div>

      <main class="flex min-w-0 flex-1 flex-col">
        <!-- 菜单栏 -->
        <div class="flex h-11 shrink-0 items-center justify-between border-b border-neutral-200 bg-white/80 px-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/80">
          <div class="flex min-w-0 items-center gap-2">
            <button
              type="button"
              class="grid size-7 place-items-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
              :title="sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'"
              @click="lib.toggleSidebar()"
            >
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M9 4v16" />
              </svg>
            </button>

            <nav class="flex min-w-0 items-center gap-1.5 text-xs text-neutral-400 dark:text-neutral-500">
              <span v-if="!activeWork">书架</span>
              <template v-else>
                <span>{{ isNovel ? '中长篇小说' : '随笔' }}</span>
                <span class="text-neutral-300 dark:text-neutral-600">/</span>
                <span class="truncate text-neutral-700 dark:text-neutral-200">{{ activeWork.title }}</span>
                <template v-if="isNovel && activeChapter">
                  <span class="text-neutral-300 dark:text-neutral-600">/</span>
                  <span class="font-medium text-indigo-600 dark:text-indigo-400">第 {{ activeChapter.no }} 章</span>
                </template>
              </template>
            </nav>
          </div>

          <div class="flex items-center gap-1.5">
            <span class="mr-1 flex items-center gap-1.5 text-[11.5px] text-neutral-400 dark:text-neutral-500">
              <span class="size-1.5 rounded-full bg-green-500 dark:bg-green-400"></span>已自动保存
            </span>

            <ColorPicker />

            <ThemeToggle />

            <button
              type="button"
              class="grid size-7 place-items-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
              title="导出"
              @click="modal = 'export'"
            >
              <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 4v12M7 11l5 5 5-5" />
                <path d="M4 20h16" />
              </svg>
            </button>

            <button
              type="button"
              class="grid size-7 place-items-center rounded-lg bg-neutral-100 text-neutral-800 transition hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
              title="设置"
              @click="modal = 'settings'"
            >
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z" />
              </svg>
            </button>

          </div>
        </div>

        <div class="flex min-h-0 flex-1">
          <ChapterList
            v-if="isNovel"
            :work="activeWork"
            :active-no="activeChapterNo"
            :editing-no="editingNo"
            :characters="activeCharacters"
            :editing-character-id="editingCharacterId"
            @select="lib.selectChapter"
            @add="onAddChapter"
            @jump-latest="lib.jumpToLatest()"
            @context="onChapterContext"
            @commit-title="onCommitTitle"
            @cancel-edit="editingNo = 0"
            @add-character="onAddCharacter"
            @context-character="onCharacterContext"
            @commit-character="onCommitCharacter"
            @cancel-character="editingCharacterId = ''"
          />
          <EditorPane
            ref="editorRef"
            :work="activeWork"
            :chapter="activeChapter"
            :settings="settings"
            :view="view"
            @update:view="view = $event"
            @update:body="onBodyUpdate"
          />
        </div>
      </main>
    </div>

    <NewWorkDialog :open="modal === 'new'" :type="newType" @close="modal = null" @create="onCreate" />
    <SettingsDialog :open="modal === 'settings'" :settings="settings" @close="modal = null" />
    <ExportDialog
      :open="modal === 'export'"
      :work="activeWork"
      :chapter="activeChapter"
      :get-content="exportContent"
      @close="modal = null"
      @done="onExportDone"
    />

    <MaterialDialog
      :open="modal === 'materials'"
      :materials="materials"
      :can-insert="!!activeWork && (activeWork.type === 'essay' || !!activeChapter)"
      @close="modal = null"
      @add="onAddMaterial"
      @remove="lib.removeMaterial"
      @insert="onInsertMaterial"
    />

    <ContextMenu
      :open="menu.open"
      :x="menu.x"
      :y="menu.y"
      :items="menuItems"
      @select="onMenuSelect"
      @close="menu.open = false"
    />

    <!-- 删除二次确认（作品 / 章节共用） -->
    <AppModal :open="!!pendingDelete" :title="pendingDialogTitle" width="max-w-sm" @close="pendingDelete = null">
      <p class="text-[13px] text-neutral-700 dark:text-neutral-200">
        确定删除{{ pendingLabel }}吗？
      </p>
      <p class="mt-1.5 text-[11.5px] leading-5 text-neutral-400 dark:text-neutral-500">
        {{ pendingHint }}
      </p>

      <template #footer>
        <button
          type="button"
          class="h-8 rounded-lg border border-neutral-200 px-3 text-[12.5px] text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          @click="pendingDelete = null"
        >
          取消
        </button>
        <button
          type="button"
          class="h-8 rounded-lg bg-red-600 px-3 text-[12.5px] font-medium text-white shadow-sm transition hover:bg-red-700"
          @click="confirmDelete"
        >
          删除
        </button>
      </template>
    </AppModal>

    <Transition
      enter-active-class="transition duration-150"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-150"
      leave-to-class="translate-y-2 opacity-0"
    >
      <div
        v-if="toast"
        class="fixed bottom-5 right-5 z-50 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[12px] text-neutral-700 shadow-lg dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
      >
        {{ toast }}
      </div>
    </Transition>
  </div>
</template>
