import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// 暴露给渲染进程的自定义 API
const api = {
  /** 当前平台，渲染进程据此决定窗口按钮位置（macOS 用原生红绿灯） */
  platform: process.platform,

  /** 主题：'light' | 'dark' | 'system' */
  setTheme: (mode) => ipcRenderer.invoke('theme:set', mode),

  /** 窗口控制：'minimize' | 'toggle-maximize' | 'close' */
  windowControl: (action) => ipcRenderer.invoke('window:control', action),

  /** 打开 / 导入：kind = 'work' | 'import'，返回 { canceled, filePaths } */
  openFiles: (kind) => ipcRenderer.invoke('dialog:open', kind),

  /** 读取文件内容：返回 [{ path, name, content, reason? }] */
  readFiles: (paths) => ipcRenderer.invoke('file:read', paths),

  /** 导出：{ defaultPath, content } -> { canceled, filePath } */
  saveFile: (payload) => ipcRenderer.invoke('dialog:save', payload)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('desktop', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.desktop = api
}
