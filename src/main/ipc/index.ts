import { ipcMain } from 'electron'
import { IPC } from '@shared/ipc-channels'
import { indexEngine } from '../services/index-engine'
import { searchService } from '../services/search-service'
import { tagService, favoriteService, recentService } from '../services/metadata-service'
import type { SearchFilter } from '@shared/types'

export function setupIpcHandlers() {
  // ============ 索引管理 ============
  ipcMain.handle(IPC.INDEX_ADD_FOLDER, async (_, folderPath: string) => {
    const folder = indexEngine.addFolder(folderPath)
    indexEngine.restartWatcher()
    return folder
  })

  ipcMain.handle(IPC.INDEX_REMOVE_FOLDER, async (_, id: number) => {
    indexEngine.removeFolder(id)
    return true
  })

  ipcMain.handle(IPC.INDEX_LIST_FOLDERS, () => {
    return indexEngine.listFolders()
  })

  ipcMain.handle(IPC.INDEX_START, async () => {
    indexEngine.startIndexing()
    return true
  })

  ipcMain.handle(IPC.INDEX_STOP, () => {
    indexEngine.stopIndexing()
    return true
  })

  ipcMain.handle(IPC.INDEX_REBUILD, async () => {
    await indexEngine.rebuildIndex()
    return true
  })

  ipcMain.handle(IPC.INDEX_STATUS, () => {
    return {
      status: indexEngine.getStatus(),
    }
  })

  ipcMain.handle(IPC.INDEX_STATS, () => {
    return indexEngine.getStats()
  })

  // ============ 排除规则 ============
  ipcMain.handle(IPC.EXCLUDE_LIST, () => {
    return indexEngine.listExcludeRules()
  })

  ipcMain.handle(IPC.EXCLUDE_ADD, async (_, pattern: string, type: 'glob' | 'regex' | 'path') => {
    return indexEngine.addExcludeRule(pattern, type)
  })

  ipcMain.handle(IPC.EXCLUDE_REMOVE, (_, id: number) => {
    indexEngine.removeExcludeRule(id)
    return true
  })

  // ============ 搜索 ============
  ipcMain.handle(IPC.SEARCH_QUERY, (_, filter: SearchFilter) => {
    return searchService.search(filter)
  })

  ipcMain.handle(IPC.SEARCH_GET_CONTENT, (_, filePath: string) => {
    return indexEngine.getDocumentContent(filePath)
  })

  // ============ 标签 ============
  ipcMain.handle(IPC.TAG_LIST, () => {
    return tagService.list()
  })

  ipcMain.handle(IPC.TAG_CREATE, (_, name: string, color?: string) => {
    return tagService.create(name, color)
  })

  ipcMain.handle(IPC.TAG_DELETE, (_, id: number) => {
    tagService.delete(id)
    return true
  })

  ipcMain.handle(IPC.TAG_ASSIGN, (_, documentId: number, tagId: number) => {
    tagService.assign(documentId, tagId)
    return true
  })

  ipcMain.handle(IPC.TAG_UNASSIGN, (_, documentId: number, tagId: number) => {
    tagService.unassign(documentId, tagId)
    return true
  })

  ipcMain.handle(IPC.TAG_GET_DOCS, (_, tagId: number) => {
    return tagService.getTagDocuments(tagId)
  })

  // ============ 收藏 ============
  ipcMain.handle(IPC.FAVORITE_LIST, (_, limit?: number) => {
    return favoriteService.list(limit)
  })

  ipcMain.handle(IPC.FAVORITE_ADD, (_, filePath: string, documentId?: number) => {
    return favoriteService.add(filePath, documentId)
  })

  ipcMain.handle(IPC.FAVORITE_REMOVE, (_, filePath: string) => {
    favoriteService.remove(filePath)
    return true
  })

  ipcMain.handle(IPC.FAVORITE_CHECK, (_, filePath: string) => {
    return favoriteService.check(filePath)
  })

  // ============ 最近打开 ============
  ipcMain.handle(IPC.RECENT_LIST, (_, limit?: number) => {
    return recentService.list(limit)
  })

  ipcMain.handle(IPC.RECENT_ADD, (_, filePath: string, documentId?: number) => {
    recentService.add(filePath, documentId)
    return true
  })

  ipcMain.handle(IPC.RECENT_CLEAR, () => {
    recentService.clear()
    return true
  })

  // ============ 设置 ============
  ipcMain.handle(IPC.SETTINGS_GET, () => {
    // 简化：从内存返回默认设置
    return {
      theme: 'dark',
      globalShortcut: 'CommandOrControl+Shift+Space',
      startOnBoot: false,
      minToTray: true,
      maxSearchResults: 50,
      excludePatterns: [],
    }
  })

  ipcMain.handle(IPC.SETTINGS_SET, (_, settings: any) => {
    // TODO: 持久化到 electron-store
    console.log('设置更新:', settings)
    return true
  })
}
