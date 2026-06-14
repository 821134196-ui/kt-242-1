// 文档文件类型
export type FileType = 'txt' | 'markdown' | 'pdf' | 'docx' | 'unknown'

// 文档元数据
export interface DocumentMeta {
  id?: number
  filePath: string
  fileName: string
  fileType: FileType
  fileSize: number
  lastModified: number
  createdAt?: number
  indexedAt?: number
}

// 解析结果
export interface ParseResult {
  content: string
  title?: string
  metadata?: Record<string, any>
}

// 索引状态
export type IndexStatus = 'idle' | 'indexing' | 'error' | 'rebuilding'

// 索引统计
export interface IndexStats {
  totalDocuments: number
  totalSize: number
  indexSize: number
  status: IndexStatus
  lastIndexedAt?: number
}

// 搜索结果项
export interface SearchResult {
  id: number
  filePath: string
  fileName: string
  fileType: FileType
  fileSize: number
  lastModified: number
  snippet: string
  highlightOffsets: [number, number][]
  rank: number
}

// 搜索过滤条件
export interface SearchFilter {
  query: string
  fileTypes?: FileType[]
  pathPrefix?: string
  limit?: number
  offset?: number
  fuzzy?: boolean
  prefix?: boolean
}

// 搜索结果分页
export interface SearchResultPage {
  results: SearchResult[]
  total: number
  tookMs: number
}

// 标签
export interface Tag {
  id: number
  name: string
  color?: string
  createdAt: number
}

// 文档-标签关联
export interface DocumentTag {
  documentId: number
  tagId: number
}

// 收藏项
export interface Favorite {
  id: number
  documentId: number
  filePath: string
  createdAt: number
}

// 最近打开
export interface RecentItem {
  id: number
  documentId: number
  filePath: string
  openedAt: number
}

// 索引文件夹配置
export interface IndexFolder {
  id: number
  path: string
  enabled: boolean
  createdAt: number
}

// 排除规则
export interface ExcludeRule {
  id: number
  pattern: string
  type: 'glob' | 'regex' | 'path'
  createdAt: number
}

// 应用设置
export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  globalShortcut: string
  startOnBoot: boolean
  minToTray: boolean
  maxSearchResults: number
  excludePatterns: string[]
}
