import { app, shell, BrowserWindow, ipcMain, nativeTheme, dialog } from 'electron'
import { join } from 'path'
import { writeFile, readFile } from 'fs/promises'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'

// 被 import 的配置会进入主进程的构建图：
// 改这个文件 -> electron-vite 重建 -> Electron 自动重启，不用手动关窗口。
import appConfig from '../../app.config.json'

/** 窗口控制按钮的配色交给渲染进程，主进程只负责创建窗口 */

function createWindow() {
  const { width, height, minWidth, minHeight } = appConfig.window ?? {}

  const mainWindow = new BrowserWindow({
    width: width ?? 1440,
    height: height ?? 900,
    minWidth: minWidth ?? 1120,
    minHeight: minHeight ?? 700,
    show: false,
    autoHideMenuBar: true,
    // 跨平台：隐藏系统标题栏，窗口按钮由渲染进程自绘
    // （macOS 保留原生红绿灯，渲染进程按 platform 判断是否绘制按钮）
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'hidden',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => mainWindow.show())

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// 渲染进程切换主题 -> 同步原生窗口
ipcMain.handle('theme:set', (_event, mode) => {
  if (['light', 'dark', 'system'].includes(mode)) {
    nativeTheme.themeSource = mode
  }
  return nativeTheme.themeSource
})

// 窗口控制（跨平台自绘按钮）
ipcMain.handle('window:control', (event, action) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return null

  if (action === 'minimize') win.minimize()
  else if (action === 'toggle-maximize') win.isMaximized() ? win.unmaximize() : win.maximize()
  else if (action === 'close') win.close()

  return win.isMaximized()
})

// 打开 / 导入：系统文件选择框
ipcMain.handle('dialog:open', async (event, kind) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  const textFilters = [
    { name: '文本文件', extensions: ['txt', 'md', 'markdown', 'json'] },
    { name: '全部文件', extensions: ['*'] }
  ]
  const filters =
    kind === 'work'
      ? textFilters
      : [
          ...textFilters,
          { name: '文档', extensions: ['docx', 'pdf', 'epub'] }
        ]

  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: kind === 'work' ? '打开作品' : '导入文件',
    buttonLabel: kind === 'work' ? '打开' : '导入',
    properties: ['openFile', 'multiSelections'],
    filters
  })

  return { canceled, filePaths }
})

// 读取选中文件的内容（供导入解析）
ipcMain.handle('file:read', async (_event, paths) => {
  const BINARY = ['docx', 'doc', 'pdf', 'epub', 'mobi', 'zip', 'png', 'jpg', 'jpeg', 'gif']
  const list = Array.isArray(paths) ? paths : []
  const out = []

  for (const p of list) {
    const name = String(p).split(/[\\/]/).pop()
    const ext = (name.split('.').pop() || '').toLowerCase()
    try {
      if (BINARY.includes(ext)) {
        out.push({ path: p, name, content: null, reason: `${ext} 暂不支持解析` })
        continue
      }
      const buf = await readFile(p)
      out.push({ path: p, name, content: buf.toString('utf8') })
    } catch (err) {
      out.push({ path: p, name, content: null, reason: err.message })
    }
  }
  return out
})

// 导出：系统保存框 + 写文件
ipcMain.handle('dialog:save', async (event, payload) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  const { defaultPath = 'export.txt', content = '' } = payload ?? {}
  const ext = defaultPath.split('.').pop() || 'txt'

  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: '导出',
    defaultPath,
    filters: [{ name: ext.toUpperCase(), extensions: [ext] }]
  })
  if (canceled || !filePath) return { canceled: true }

  await writeFile(filePath, content, 'utf8')
  return { canceled: false, filePath }
})

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.lightwriter.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  nativeTheme.themeSource = appConfig.defaultTheme ?? 'system'

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
