import { ref } from 'vue'

/**
 * 强调色方案。
 * Tailwind v4 把颜色编译成 var(--color-indigo-*)，因此运行时覆盖这组变量
 * 就能同时改变按钮、标签、选中态等所有用到主色的地方，无需改类名。
 */
export const ACCENTS = [
  {
    key: 'indigo',
    label: '靛蓝',
    shades: {
      50: '#eef2ff',
      100: '#e0e7ff',
      200: '#c7d2fe',
      300: '#a5b4fc',
      400: '#818cf8',
      500: '#6366f1',
      600: '#4f46e5',
      700: '#4338ca'
    }
  },
  {
    key: 'blue',
    label: '天蓝',
    shades: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8'
    }
  },
  {
    key: 'emerald',
    label: '翠绿',
    shades: {
      50: '#ecfdf5',
      100: '#d1fae5',
      200: '#a7f3d0',
      300: '#6ee7b7',
      400: '#34d399',
      500: '#10b981',
      600: '#059669',
      700: '#047857'
    }
  },
  {
    key: 'violet',
    label: '紫罗兰',
    shades: {
      50: '#f5f3ff',
      100: '#ede9fe',
      200: '#ddd6fe',
      300: '#c4b5fd',
      400: '#a78bfa',
      500: '#8b5cf6',
      600: '#7c3aed',
      700: '#6d28d9'
    }
  },
  {
    key: 'rose',
    label: '玫瑰',
    shades: {
      50: '#fff1f2',
      100: '#ffe4e6',
      200: '#fecdd3',
      300: '#fda4af',
      400: '#fb7185',
      500: '#f43f5e',
      600: '#e11d48',
      700: '#be123c'
    }
  },
  {
    key: 'amber',
    label: '琥珀',
    shades: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309'
    }
  }
]

const STORAGE_KEY = 'qw-accent'
const STORAGE_VARS = 'qw-accent-vars'

function readStored() {
  try {
    return ACCENTS.find((a) => a.key === localStorage.getItem(STORAGE_KEY)) ?? ACCENTS[0]
  } catch {
    return ACCENTS[0]
  }
}

const current = ref(readStored())

/** 把一组色值写到 :root 上，并缓存到 localStorage 供首屏脚本复用 */
export function applyAccent(accent) {
  if (typeof document === 'undefined' || !accent) return
  const root = document.documentElement
  Object.entries(accent.shades).forEach(([shade, color]) => {
    root.style.setProperty(`--color-indigo-${shade}`, color)
  })
  try {
    localStorage.setItem(STORAGE_KEY, accent.key)
    localStorage.setItem(STORAGE_VARS, JSON.stringify(accent.shades))
  } catch {
    /* 隐私模式下忽略 */
  }
}

export function useAccent() {
  function setAccent(key) {
    const accent = ACCENTS.find((a) => a.key === key)
    if (!accent) return
    current.value = accent
    applyAccent(accent)
  }

  return { accent: current, accents: ACCENTS, setAccent, applyAccent }
}
