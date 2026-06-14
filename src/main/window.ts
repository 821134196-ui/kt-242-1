import { app, BrowserWindow, globalShortcut, Tray, Menu, ipcMain, shell } from 'electron'
import path from 'path'
import { IPC } from '@shared/ipc-channels'
import { setupIpcHandlers } from './ipc'
import { getDb } from './db'

let mainWindow: BrowserWindow | null = null
let previewWindow: BrowserWindow | null = null
let tray: Tray | null = null

const isDev = !app.isPackaged

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#1a1a2e',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    show: false,
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:33445')
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('close', (e) => {
    if ((app as any).isQuiting) return
    e.preventDefault()
    mainWindow?.hide()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createPreviewWindow() {
  if (previewWindow) {
    previewWindow.focus()
    return previewWindow
  }

  previewWindow = new BrowserWindow({
    width: 800,
    height: 600,
    minWidth: 600,
    minHeight: 400,
    frame: true,
    backgroundColor: '#fff',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  const previewUrl = isDev
    ? 'http://localhost:33445/#/preview'
    : `file://${path.join(__dirname, '../renderer/index.html')}#/preview`

  previewWindow.loadURL(previewUrl)

  previewWindow.on('closed', () => {
    previewWindow = null
  })

  return previewWindow
}

function createTray() {
  const iconPath = path.join(__dirname, '../renderer/assets/tray.png')
  tray = new Tray(iconPath)

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示主窗口', click: () => showMainWindow() },
    { label: '全局搜索', click: () => showMainWindow() },
    { type: 'separator' },
    { label: '退出', click: () => {
      (app as any).isQuiting = true
      app.quit()
    }},
  ])

  tray.setToolTip('Local Knowledge Base')
  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    toggleMainWindow()
  })
}

function registerGlobalShortcut() {
  // 默认快捷键：Ctrl+Shift+Space
  const ret = globalShortcut.register('CommandOrControl+Shift+Space', () => {
    toggleMainWindow()
  })

  if (!ret) {
    console.warn('全局快捷键注册失败')
  }
}

function toggleMainWindow() {
  if (!mainWindow) {
    createMainWindow()
    return
  }
  if (mainWindow.isVisible()) {
    mainWindow.hide()
  } else {
    mainWindow.show()
    mainWindow.focus()
  }
}

function showMainWindow() {
  if (!mainWindow) {
    createMainWindow()
  } else {
    mainWindow.show()
    mainWindow.focus()
  }
}

function setupWindowIpc() {
  ipcMain.handle(IPC.WINDOW_MINIMIZE, () => {
    mainWindow?.minimize()
  })

  ipcMain.handle(IPC.WINDOW_MAXIMIZE, () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
    return mainWindow?.isMaximized()
  })

  ipcMain.handle(IPC.WINDOW_CLOSE, () => {
    mainWindow?.hide()
  })

  ipcMain.handle(IPC.SHELL_OPEN_PATH, (_, filePath: string) => {
    shell.openPath(filePath)
  })

  ipcMain.handle(IPC.SHELL_SHOW_IN_FOLDER, (_, filePath: string) => {
    shell.showItemInFolder(filePath)
  })

  ipcMain.handle(IPC.APP_QUIT, () => {
    ;(app as any).isQuiting = true
    app.quit()
  })
}

app.whenReady().then(() => {
  getDb() // 初始化数据库
  createMainWindow()
  createTray()
  registerGlobalShortcut()
  setupWindowIpc()
  setupIpcHandlers()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // 不退出，保持托盘运行
  }
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})
