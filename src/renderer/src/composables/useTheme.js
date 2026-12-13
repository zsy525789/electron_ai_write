import { ref, watch, onMounted, onUnmounted } from 'vue'

export const THEME_KEY = 'qw-theme'
export const THEMES = ['light', 'dark', 'system']

const media = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null

function readStored() {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return THEMES.includes(v) ? v : 'system'
  } catch {
    return 'system'
  }
}

/** 当前模式解析为实际是否深色 */
export function resolveDark(mode, systemDark) {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  return systemDark
}

const mode = ref(typeof window === 'undefined' ? 'system' : readStored())
const systemDark = ref(media ? media.matches : false)

function apply() {
  if (typeof document === 'undefined') return
  const dark = resolveDark(mode.value, systemDark.value)
  document.documentElement.classList.toggle('dark', dark)
  // 通知 Electron 主进程同步窗口边框 / 原生控件配色
  window.desktop?.setTheme?.(mode.value)
}

watch([mode, systemDark], apply, { immediate: true })

export function useTheme() {
  function setMode(next) {
    if (!THEMES.includes(next)) return
    mode.value = next
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {}
  }

  function onSystemChange(e) {
    systemDark.value = e.matches
  }

  onMounted(() => media?.addEventListener('change', onSystemChange))
  onUnmounted(() => media?.removeEventListener('change', onSystemChange))

  return { mode, systemDark, setMode, themes: THEMES }
}
