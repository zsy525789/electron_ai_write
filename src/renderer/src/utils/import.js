/**
 * 把导入的文本/JSON 解析成章节。
 * 支持：
 *  - .txt：识别「第X章 / 第X节 / 第X回」标题行（中英文数字均可），也支持 # 标题
 *  - .md ：识别 # 标题
 *  - .json：{ chapters: [...] } 或数组（字符串 / {title, content}）
 */
const CJK_NUM = '零一二三四五六七八九十百千两'
const HEADING_RE = new RegExp(
  `^\\s*(?:#{1,4}\\s*)?第\\s*[0-9${CJK_NUM}]+\\s*[章节回]\\s*[:：、.\\-—]?\\s*(.*)$`
)
const MD_HEADING_RE = /^\s*#{1,4}\s+(.+?)\s*$/
const HAS_TAG_RE = /<[a-z][\s\S]*?>/i

export function stripTags(html = '') {
  return html.replace(/<[^>]*>/g, '')
}

/** 中文按字计、英文按词计，忽略空白 */
export function countWords(html = '') {
  const text = stripTags(html).trim()
  if (!text) return 0
  const cjk = (text.match(/[\u4e00-\u9fa5]/g) || []).length
  const latin = (text.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[a-zA-Z0-9]+/g) || []).length
  return cjk + latin
}

function escapeHtml(s = '') {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** 纯文本 -> 段落 HTML（空行分段） */
export function textToHtml(raw = '') {
  const blocks = raw
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
  if (!blocks.length) return ''
  return blocks.map((b) => `<p>${escapeHtml(b).replace(/\n/g, '<br>')}</p>`).join('')
}

function parseJson(raw) {
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  const list = Array.isArray(data) ? data : (data.chapters ?? data.sections ?? data.volumes)
  if (!Array.isArray(list)) return null

  const flat = list.flatMap((item) =>
    item && Array.isArray(item.chapters) ? item.chapters : [item]
  )
  if (!flat.length) return null

  return flat.map((item, i) => {
    if (typeof item === 'string') return { title: `第 ${i + 1} 章`, body: textToHtml(item) }
    const title = item?.title ?? item?.name ?? `第 ${i + 1} 章`
    const content = item?.body ?? item?.content ?? item?.text ?? ''
    return {
      title: String(title).trim(),
      body: HAS_TAG_RE.test(content) ? content : textToHtml(String(content))
    }
  })
}

function parsePlainText(raw) {
  const text = raw.replace(/\r\n?/g, '\n')
  const lines = text.split('\n')
  const chapters = []
  let current = null
  let buffer = []

  const flush = () => {
    if (!current) return
    chapters.push({ title: current.title, body: textToHtml(buffer.join('\n')) })
    buffer = []
  }

  for (const line of lines) {
    const m = line.match(HEADING_RE) ?? line.match(MD_HEADING_RE)
    if (m) {
      flush()
      current = { title: (m[1] ?? '').trim() }
    } else {
      if (!current) current = { title: '' }
      buffer.push(line)
    }
  }
  flush()

  // 没识别出章节标题：整篇作为一章
  if (!chapters.length || (chapters.length === 1 && !chapters[0].title)) {
    return [{ title: '正文', body: textToHtml(text) }]
  }

  return chapters.map((c, i) => ({
    title: c.title || `第 ${i + 1} 章`,
    body: c.body || '<p><br></p>'
  }))
}

/** 入口：返回 [{ title, body }]，无法解析时返回 null */
export function parseDocument(name = '', raw) {
  if (raw == null) return null
  const ext = (name.split('.').pop() || '').toLowerCase()

  if (ext === 'json') {
    const json = parseJson(raw)
    if (json) return json
  }
  return parsePlainText(raw)
}
