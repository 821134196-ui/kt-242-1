import type {
  SearchFilter,
  SearchResultPage,
  IndexStats,
  IndexFolder,
  ExcludeRule,
  Tag,
  Favorite,
  RecentItem,
  AppSettings,
  IndexStatus,
} from '@shared/types'

export interface ElectronAPI {
  // 窗口控制
  minimize: () => Promise<void>
  maximize: () => Promise<boolean>
  close: () => Promise<void>

  // 索引管理
  addFolder: (path: string) => Promise<IndexFolder>
  removeFolder: (id: number) => Promise<boolean>
  listFolders: () => Promise<IndexFolder[]>
  startIndex: () => Promise<boolean>
  stopIndex: () => Promise<boolean>
  rebuildIndex: () => Promise<boolean>
  getIndexStatus: () => Promise<{ status: IndexStatus }>
  getIndexStats: () => Promise<IndexStats>

  // 排除规则
  listExcludes: () => Promise<ExcludeRule[]>
  addExclude: (pattern: string, type: 'glob' | 'regex' | 'path') => Promise<ExcludeRule>
  removeExclude: (id: number) => Promise<boolean>

  // 搜索
  search: (filter: SearchFilter) => Promise<SearchResultPage>
  getDocumentContent: (filePath: string) => Promise<{ content: string; fileType: string } | null>

  // 标签
  listTags: () => Promise<Tag[]>
  createTag: (name: string, color?: string) => Promise<Tag>
  deleteTag: (id: number) => Promise<boolean>
  assignTag: (documentId: number, tagId: number) => Promise<boolean>
  unassignTag: (documentId: number, tagId: number) => Promise<boolean>
  getTagDocuments: (tagId: number) => Promise<any[]>

  // 收藏
  listFavorites: (limit?: number) => Promise<Favorite[]>
  addFavorite: (filePath: string, documentId?: number) => Promise<Favorite>
  removeFavorite: (filePath: string) => Promise<boolean>
  checkFavorite: (filePath: string) => Promise<boolean>

  // 最近打开
  listRecent: (limit?: number) => Promise<RecentItem[]>
  addRecent: (filePath: string, documentId?: number) => Promise<boolean>
  clearRecent: () => Promise<boolean>

  // 设置
  getSettings: () => Promise<AppSettings>
  setSettings: (settings: AppSettings) => Promise<boolean>

  // 系统
  openPath: (filePath: string) => Promise<void>
  showInFolder: (filePath: string) => Promise<void>
  quit: () => Promise<void>
}
