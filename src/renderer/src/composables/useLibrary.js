import { computed, ref, watch } from 'vue'
import { novels as seedNovels, essays as seedEssays } from '../data/works'
import { parseDocument, countWords } from '../utils/import'

export function latestChapter(work) {
  const list = (work?.volumes ?? []).flatMap((v) => v.chapters)
  if (!list.length) return null
  return list.reduce((best, ch) => (ch.no > best.no ? ch : best), list[0])
}

const STORAGE_KEY = 'qw-library'

const novels = ref([])
const essays = ref([])
const materials = ref([])
/** 上次打开的作品/章节，随书架一起持久化 */
let restoredSelection = null

/** 从本地存储恢复书架；首次运行才使用内置示例数据 */
function restoreLibrary() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (raw && Array.isArray(raw.novels)) {
      novels.value = raw.novels
      essays.value = Array.isArray(raw.essays) ? raw.essays : []
      materials.value = Array.isArray(raw.materials) ? raw.materials : []
      restoredSelection = {
        activeId: raw.activeId ?? '',
        activeChapterNo: raw.activeChapterNo ?? 0
      }
      return true
    }
  } catch {
    /* 数据损坏就当首次运行 */
  }
  return false
}

if (!restoreLibrary()) {
  novels.value = seedNovels.map((n) => ({ ...n }))
  essays.value = seedEssays.map((e) => ({ ...e }))
}

const query = ref('')
const allIds = [...novels.value, ...essays.value].map((w) => w.id)
const firstWork =
  novels.value.find((w) => w.id === restoredSelection?.activeId) ??
  essays.value.find((w) => w.id === restoredSelection?.activeId) ??
  novels.value[0] ??
  essays.value[0] ??
  null

const activeId = ref(firstWork?.id ?? '')
const activeChapterNo = ref(
  restoredSelection?.activeId === firstWork?.id && restoredSelection?.activeChapterNo
    ? restoredSelection.activeChapterNo
    : (latestChapter(firstWork)?.no ?? 0)
)
const sidebarCollapsed = ref(false)
const collapsedGroups = ref({ novel: false, essay: false })

// 任何改动都落盘，刷新 / 重启不丢数据
let saveTimer = null
watch(
  [novels, essays, materials, activeId, activeChapterNo],
  () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            novels: novels.value,
            essays: essays.value,
            materials: materials.value,
            activeId: activeId.value,
            activeChapterNo: activeChapterNo.value
          })
        )
      } catch {
        /* 容量不足时忽略 */
      }
    }, 250)
  },
  { deep: true }
)

const normalize = (s) => (s ?? '').toString().trim().toLowerCase()

/** 模糊查询：标题 / 题材 / 备注，逐字包含即可（支持“长夜”“悬疑”“草稿”混着搜） */
function matches(work) {
  const q = normalize(query.value)
  if (!q) return true
  const haystack = normalize([work.title, work.genre, work.meta].filter(Boolean).join(' '))
  return q.split(/\s+/).every((token) => haystack.includes(token))
}

const filteredNovels = computed(() => novels.value.filter(matches))
const filteredEssays = computed(() => essays.value.filter(matches))
const totalMatches = computed(() => filteredNovels.value.length + filteredEssays.value.length)

const allWorks = computed(() => [...novels.value, ...essays.value])
const activeWork = computed(() => allWorks.value.find((w) => w.id === activeId.value) ?? null)
const isNovel = computed(() => activeWork.value?.type === 'novel')
const activeChapter = computed(() =>
  (activeWork.value?.volumes ?? [])
    .flatMap((v) => v.chapters)
    .find((c) => c.no === activeChapterNo.value) ?? null
)

/** 当前作品总字数（实时的，随输入/增删章节变化） */
const activeWords = computed(() => {
  const work = activeWork.value
  if (!work) return 0
  if (work.type === 'essay') return work.words ?? 0
  return (work.volumes ?? [])
    .flatMap((v) => v.chapters)
    .reduce((sum, c) => sum + (c.words ?? 0), 0)
})

function selectWork(work) {
  activeId.value = work.id
  activeChapterNo.value = latestChapter(work)?.no ?? 0
}

function selectChapter(no) {
  activeChapterNo.value = no
}

/** 跳到最新章节（章节号最大的那一章） */
function jumpToLatest() {
  const ch = latestChapter(activeWork.value)
  if (ch) activeChapterNo.value = ch.no
  return ch?.no ?? 0
}

function toggleGroup(key) {
  collapsedGroups.value[key] = !collapsedGroups.value[key]
}

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

let seq = 100
function createWork({ type, title, genre }) {
  const work = {
    id: `${type}-${Date.now()}-${seq++}`,
    type,
    title: title.trim(),
    genre: genre?.trim() || (type === 'novel' ? '未分类' : ''),
    color: type === 'novel' ? 'bg-slate-700' : 'bg-neutral-800',
    read: 0,
    total: 0,
    words: 0,
    body: type === 'essay' ? '<p><br></p>' : undefined,
    meta: '新建 · 刚刚',
    characters: [],
    volumes: []
  }
  if (type === 'novel') novels.value.unshift(work)
  else essays.value.unshift(work)
  selectWork(work)
  return work
}

function openFromFile(path) {
  const name = path.split(/[\\/]/).pop() ?? '未命名'
  const title = name.replace(/\.(json|md|txt|docx|pdf|epub)$/i, '')
  return createWork({ type: 'novel', title, genre: '导入' })
}

/** 导入文件：解析成章节后建作品；解析不出返回 null */
function importWork(name, content) {
  const parsed = parseDocument(name, content)
  if (!parsed?.length) return null

  const chapters = parsed.map((c, i) => ({
    no: i + 1,
    title: c.title || `第 ${i + 1} 章`,
    body: c.body || '<p><br></p>',
    words: countWords(c.body || ''),
    latest: i === parsed.length - 1
  }))

  const baseTitle = name.replace(/\.[^.]+$/, '') || '导入作品'
  let title = baseTitle
  let suffix = 2
  while (novels.value.some((w) => w.title === title)) title = `${baseTitle} (${suffix++})`

  const work = {
    id: `novel-${Date.now()}-${seq++}`,
    type: 'novel',
    title,
    genre: '导入',
    color: 'bg-slate-700',
    read: chapters.length,
    total: chapters.length,
    meta: `导入 · ${new Date().toLocaleDateString('zh-CN')}`,
    characters: [],
    volumes: [{ title: '导入内容', count: chapters.length, chapters }]
  }

  novels.value.unshift(work)
  selectWork(work)
  return work
}

function removeWork(work) {
  if (!work) return
  if (work.type === 'novel') novels.value = novels.value.filter((w) => w.id !== work.id)
  else essays.value = essays.value.filter((w) => w.id !== work.id)

  if (activeId.value === work.id) {
    const next = novels.value[0] ?? essays.value[0] ?? null
    if (next) selectWork(next)
    else {
      activeId.value = ''
      activeChapterNo.value = 0
    }
  }
}

function renameWork(work, title) {
  const target = allWorks.value.find((w) => w.id === work?.id)
  if (target && title?.trim()) target.title = title.trim()
}

function currentChapters(work = activeWork.value) {
  return (work?.volumes ?? []).flatMap((v) => v.chapters)
}

function renameChapter(no, title) {
  const ch = currentChapters().find((c) => c.no === no)
  if (ch && title?.trim()) ch.title = title.trim()
}

function deleteChapter(no) {
  const work = activeWork.value
  if (!work) return
  for (const v of work.volumes) {
    v.chapters = v.chapters.filter((c) => c.no !== no)
    v.count = v.chapters.length
  }
  work.volumes = work.volumes.filter((v) => v.chapters.length)

  const latest = latestChapter(work)
  work.total = latest?.no ?? 0
  work.read = latest?.no ?? 0
  if (activeChapterNo.value === no) activeChapterNo.value = latest?.no ?? 0
}

/** 正文写回数据层：切章节、改名、切视图都不会丢 */
function setChapterBody(no, html) {
  const ch = currentChapters().find((c) => c.no === no)
  if (!ch) return
  ch.body = html
  ch.words = countWords(html)
}

/** 往当前章节末尾追加一段（素材插入用） */
function appendToChapter(no, text) {
  const ch = currentChapters().find((c) => c.no === no)
  if (!ch) return false
  const base = ch.body && ch.body !== '<p><br></p>' ? ch.body : ''
  const html = `${base}<p>${text}</p>`
  ch.body = html
  ch.words = countWords(html)
  return true
}

/** 随笔正文写回（随笔没有章节，body 挂在作品上） */
function setEssayBody(html) {
  const work = activeWork.value
  if (!work || work.type !== 'essay') return
  work.body = html
  work.words = countWords(html)
}

/** 素材插入：随笔写作品，小说写当前章节 */
function appendText(text) {
  const work = activeWork.value
  if (!work) return false
  if (work.type === 'essay') {
    const base = work.body && work.body !== '<p><br></p>' ? work.body : ''
    setEssayBody(`${base}<p>${text}</p>`)
    return true
  }
  return appendToChapter(activeChapterNo.value, text)
}

/* ---------------- 角色 ---------------- */

const activeCharacters = computed(() => activeWork.value?.characters ?? [])

function addCharacter(name) {
  const work = activeWork.value
  if (!work) return null
  if (!work.characters) work.characters = []
  const character = { id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name }
  work.characters.push(character)
  return character
}

function renameCharacter(id, name) {
  const target = activeCharacters.value.find((c) => c.id === id)
  if (target && name?.trim()) target.name = name.trim()
}

function deleteCharacter(id) {
  const work = activeWork.value
  if (!work?.characters) return
  work.characters = work.characters.filter((c) => c.id !== id)
}

/* ---------------- 素材库 ---------------- */

function addMaterial({ title, content }) {
  const item = {
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: title?.trim() || '未命名素材',
    content: content?.trim() ?? ''
  }
  materials.value.unshift(item)
  return item
}

function removeMaterial(id) {
  materials.value = materials.value.filter((m) => m.id !== id)
}

function addChapter() {
  const work = activeWork.value
  if (!work) return null
  const last = latestChapter(work)
  const no = (last?.no ?? 0) + 1
  const chapter = { no, title: '', words: 0, body: '', latest: true }
  if (!work.volumes.length) work.volumes.push({ title: '第一卷 · 草稿', count: 0, chapters: [] })
  const lastVolume = work.volumes[work.volumes.length - 1]
  lastVolume.chapters.push(chapter)
  lastVolume.count = lastVolume.chapters.length
  work.total = no
  work.read = no
  activeChapterNo.value = no
  return chapter
}

export function useLibrary() {
  return {
    novels,
    essays,
    query,
    filteredNovels,
    filteredEssays,
    totalMatches,
    activeWork,
    activeChapter,
    activeChapterNo,
    isNovel,
    sidebarCollapsed,
    collapsedGroups,
    selectWork,
    selectChapter,
    jumpToLatest,
    toggleGroup,
    toggleSidebar,
    createWork,
    openFromFile,
    importWork,
    activeWords,
    addChapter,
    removeWork,
    renameWork,
    renameChapter,
    deleteChapter,
    setChapterBody,
    setEssayBody,
    appendToChapter,
    appendText,
    activeCharacters,
    addCharacter,
    renameCharacter,
    deleteCharacter,
    materials,
    addMaterial,
    removeMaterial,
    allWorks
  }
}
