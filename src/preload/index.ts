import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '@shared/ipc-channels'
import type { ElectronAPI } from '@shared/electron-api'

const api: ElectronAPI = {
  // 窗口控制
  minimize: () => ipcRenderer.invoke(IPC.WINDOW_MINIMIZE),
  maximize: () => ipcRenderer.invoke(IPC.WINDOW_MAXIMIZE),
  close: () => ipcRenderer.invoke(IPC.WINDOW_CLOSE),

  // 索引管理
  addFolder: (path: string) => ipcRenderer.invoke(IPC.INDEX_ADD_FOLDER, path),
  removeFolder: (id: number) => ipcRenderer.invoke(IPC.INDEX_REMOVE_FOLDER, id),
  listFolders: () => ipcRenderer.invoke(IPC.INDEX_LIST_FOLDERS),
  startIndex: () => ipcRenderer.invoke(IPC.INDEX_START),
  stopIndex: () => ipcRenderer.invoke(IPC.INDEX_STOP),
  rebuildIndex: () => ipcRenderer.invoke(IPC.INDEX_REBUILD),
  getIndexStatus: () => ipcRenderer.invoke(IPC.INDEX_STATUS),
  getIndexStats: () => ipcRenderer.invoke(IPC.INDEX_STATS),

  // 排除规则
  listExcludes: () => ipcRenderer.invoke(IPC.EXCLUDE_LIST),
  addExclude: (pattern, type) => ipcRenderer.invoke(IPC.EXCLUDE_ADD, pattern, type),
  removeExclude: (id: number) => ipcRenderer.invoke(IPC.EXCLUDE_REMOVE, id),

  // 搜索
  search: (filter) => ipcRenderer.invoke(IPC.SEARCH_QUERY, filter),
  getDocumentContent: (filePath: string) => ipcRenderer.invoke(IPC.SEARCH_GET_CONTENT, filePath),

  // 标签
  listTags: () => ipcRenderer.invoke(IPC.TAG_LIST),
  createTag: (name, color) => ipcRenderer.invoke(IPC.TAG_CREATE, name, color),
  deleteTag: (id: number) => ipcRenderer.invoke(IPC.TAG_DELETE, id),
  assignTag: (documentId, tagId) => ipcRenderer.invoke(IPC.TAG_ASSIGN, documentId, tagId),
  unassignTag: (documentId, tagId) => ipcRenderer.invoke(IPC.TAG_UNASSIGN, documentId, tagId),
  getTagDocuments: (tagId: number) => ipcRenderer.invoke(IPC.TAG_GET_DOCS, tagId),

  // 收藏
  listFavorites: (limit) => ipcRenderer.invoke(IPC.FAVORITE_LIST, limit),
  addFavorite: (filePath, documentId) => ipcRenderer.invoke(IPC.FAVORITE_ADD, filePath, documentId),
  removeFavorite: (filePath: string) => ipcRenderer.invoke(IPC.FAVORITE_REMOVE, filePath),
  checkFavorite: (filePath: string) => ipcRenderer.invoke(IPC.FAVORITE_CHECK, filePath),

  // 最近打开
  listRecent: (limit) => ipcRenderer.invoke(IPC.RECENT_LIST, limit),
  addRecent: (filePath, documentId) => ipcRenderer.invoke(IPC.RECENT_ADD, filePath, documentId),
  clearRecent: () => ipcRenderer.invoke(IPC.RECENT_CLEAR),

  // 设置
  getSettings: () => ipcRenderer.invoke(IPC.SETTINGS_GET),
  setSettings: (settings) => ipcRenderer.invoke(IPC.SETTINGS_SET, settings),

  // 系统
  openPath: (filePath: string) => ipcRenderer.invoke(IPC.SHELL_OPEN_PATH, filePath),
  showInFolder: (filePath: string) => ipcRenderer.invoke(IPC.SHELL_SHOW_IN_FOLDER, filePath),
  quit: () => ipcRenderer.invoke(IPC.APP_QUIT),
}

contextBridge.exposeInMainWorld('electronAPI', api)
