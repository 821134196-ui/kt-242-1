import { getDb } from '../db'
import type { SearchFilter, SearchResultPage, SearchResult, FileType } from '@shared/types'
import { extractSnippet } from '@shared/utils'

export class SearchService {
  search(filter: SearchFilter): SearchResultPage {
    const startTime = Date.now()
    const db = getDb()

    const {
      query,
      fileTypes,
      pathPrefix,
      limit = 20,
      offset = 0,
      fuzzy = false,
      prefix = false,
    } = filter

    let results: SearchResult[] = []
    let total = 0

    if (!query.trim()) {
      // 空查询，返回最近修改的文件
      let sql = 'SELECT * FROM documents WHERE 1=1'
      const params: any[] = []

      if (fileTypes && fileTypes.length > 0) {
        sql += ` AND file_type IN (${fileTypes.map(() => '?').join(',')})`
        params.push(...fileTypes)
      }
      if (pathPrefix) {
        sql += ' AND file_path LIKE ?'
        params.push(pathPrefix + '%')
      }

      sql += ' ORDER BY last_modified DESC LIMIT ? OFFSET ?'
      params.push(limit, offset)

      const rows = db.prepare(sql).all(...params) as any[]

      const countSql = sql.replace(/ ORDER BY.*$/, '').replace('SELECT *', 'SELECT COUNT(*) as count')
      const countRow = db.prepare(countSql).get(...params.slice(0, params.length - 2)) as any

      total = countRow?.count || 0
      results = rows.map(r => ({
        id: r.id,
        filePath: r.file_path,
        fileName: r.file_name,
        fileType: r.file_type as FileType,
        fileSize: r.file_size,
        lastModified: r.last_modified,
        snippet: '',
        highlightOffsets: [],
        rank: 0,
      }))
    } else {
      // FTS 全文搜索
      const ftsQuery = this.buildFtsQuery(query, fuzzy, prefix)

      let sql = `
        SELECT d.*, fts.rank
        FROM documents_fts fts
        JOIN documents d ON d.id = fts.rowid
        WHERE documents_fts MATCH ?
      `
      const params: any[] = [ftsQuery]

      if (fileTypes && fileTypes.length > 0) {
        sql += ` AND d.file_type IN (${fileTypes.map(() => '?').join(',')})`
        params.push(...fileTypes)
      }
      if (pathPrefix) {
        sql += ' AND d.file_path LIKE ?'
        params.push(pathPrefix + '%')
      }

      // 计算总数
      const countSql = sql.replace(/SELECT d\.\*, fts\.rank/, 'SELECT COUNT(*) as count')
        .replace(/ ORDER BY.*$/, '')
        .replace(/ LIMIT.*$/, '')

      const countRow = db.prepare(countSql).get(...params) as any
      total = countRow?.count || 0

      sql += ' ORDER BY fts.rank LIMIT ? OFFSET ?'
      params.push(limit, offset)

      const rows = db.prepare(sql).all(...params) as any[]

      results = rows.map(r => {
        // 从 FTS 获取内容以生成 snippet
        const ftsContent = db.prepare('SELECT content FROM documents_fts WHERE rowid = ?').get(r.id) as any
        const content = ftsContent?.content || ''
        const { snippet, offsets } = extractSnippet(content, query, 100, 3)

        return {
          id: r.id,
          filePath: r.file_path,
          fileName: r.file_name,
          fileType: r.file_type as FileType,
          fileSize: r.file_size,
          lastModified: r.last_modified,
          snippet,
          highlightOffsets: offsets,
          rank: r.rank,
        }
      })
    }

    return {
      results,
      total,
      tookMs: Date.now() - startTime,
    }
  }

  private buildFtsQuery(query: string, fuzzy: boolean, prefix: boolean): string {
    // 清理输入，移除特殊字符
    const terms = query.trim().split(/\s+/).filter(Boolean)

    if (terms.length === 0) return '""'

    if (fuzzy) {
      // 模糊匹配：每个词前后加 %，但 FTS5 不直接支持，用前缀 + OR
      return terms.map(t => `"${this.escapeFts(t)}"*`).join(' OR ')
    }

    if (prefix) {
      // 前缀匹配
      return terms.map(t => `"${this.escapeFts(t)}"*`).join(' ')
    }

    // 精确短语匹配
    return `"${this.escapeFts(query)}"`
  }

  private escapeFts(str: string): string {
    return str.replace(/"/g, '""').replace(/[()*]/g, '')
  }
}

export const searchService = new SearchService()
