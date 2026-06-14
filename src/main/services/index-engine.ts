import * as fs from 'fs'
import * as path from 'path'
import chokidar from 'chokidar'
import { getDb } from '../db'
import { parserRegistry } from '@shared/parser-interface'
import { registerBuiltinParsers } from '../parsers'
import type { IndexStatus, IndexStats, IndexFolder, ExcludeRule } from '@shared/types'
import { getFileExtension, getFileName, matchGlob } from '@shared/utils'

registerBuiltinParsers()

export class IndexEngine {
  private watcher: chokidar.FSWatcher | null = null
  private isIndexing = false
  private stopRequested = false
  private status: IndexStatus = 'idle'

  constructor() {
    this.loadStatus()
  }

  private loadStatus() {
    const db = getDb()
    const row = db.prepare('SELECT status FROM index_status WHERE id = 1').get() as any
    this.status = row?.status || 'idle'
  }

  getStatus(): IndexStatus {
    return this.status
  }

  getStats(): IndexStats {
    const db = getDb()
    const docRow = db.prepare(`
      SELECT COUNT(*) as count, COALESCE(SUM(file_size), 0) as size
      FROM documents
    `).get() as any

    const statusRow = db.prepare('SELECT last_indexed_at FROM index_status WHERE id = 1').get() as any

    // 估算索引大小（db 文件大小）
    let indexSize = 0
    try {
      const dbFile = (db as any).name
      if (dbFile && fs.existsSync(dbFile)) {
        indexSize = fs.statSync(dbFile).size
      }
    } catch {}

    return {
      totalDocuments: docRow?.count || 0,
      totalSize: docRow?.size || 0,
      indexSize,
      status: this.status,
      lastIndexedAt: statusRow?.last_indexed_at,
    }
  }

  // 列出索引文件夹
  listFolders(): IndexFolder[] {
    const db = getDb()
    const rows = db.prepare('SELECT * FROM index_folders ORDER BY created_at DESC').all() as any[]
    return rows.map(r => ({
      id: r.id,
      path: r.path,
      enabled: !!r.enabled,
      createdAt: r.created_at,
    }))
  }

  addFolder(folderPath: string): IndexFolder {
    const db = getDb()
    const now = Date.now()
    const info = db.prepare(
      'INSERT OR IGNORE INTO index_folders (path, enabled, created_at) VALUES (?, 1, ?)'
    ).run(folderPath, now)

    if (info.changes === 0) {
      const existing = db.prepare('SELECT * FROM index_folders WHERE path = ?').get(folderPath) as any
      return {
        id: existing.id,
        path: existing.path,
        enabled: !!existing.enabled,
        createdAt: existing.created_at,
      }
    }

    return {
      id: info.lastInsertRowid as number,
      path: folderPath,
      enabled: true,
      createdAt: now,
    }
  }

  removeFolder(id: number): void {
    const db = getDb()
    const folder = db.prepare('SELECT path FROM index_folders WHERE id = ?').get(id) as any
    if (!folder) return

    db.prepare('DELETE FROM index_folders WHERE id = ?').run(id)

    // 删除该文件夹下的所有文档
    const prefix = folder.path + path.sep
    db.prepare('DELETE FROM documents WHERE file_path LIKE ?').run(prefix + '%')

    this.restartWatcher()
  }

  // 排除规则
  listExcludeRules(): ExcludeRule[] {
    const db = getDb()
    const rows = db.prepare('SELECT * FROM exclude_rules ORDER BY created_at DESC').all() as any[]
    return rows.map(r => ({
      id: r.id,
      pattern: r.pattern,
      type: r.type,
      createdAt: r.created_at,
    }))
  }

  addExcludeRule(pattern: string, type: 'glob' | 'regex' | 'path' = 'glob'): ExcludeRule {
    const db = getDb()
    const now = Date.now()
    const info = db.prepare(
      'INSERT INTO exclude_rules (pattern, type, created_at) VALUES (?, ?, ?)'
    ).run(pattern, type, now)

    return {
      id: info.lastInsertRowid as number,
      pattern,
      type,
      createdAt: now,
    }
  }

  removeExcludeRule(id: number): void {
    const db = getDb()
    db.prepare('DELETE FROM exclude_rules WHERE id = ?').run(id)
  }

  private isExcluded(filePath: string): boolean {
    const rules = this.listExcludeRules()
    for (const rule of rules) {
      if (rule.type === 'glob') {
        const basename = path.basename(filePath)
        if (matchGlob(rule.pattern, basename) || matchGlob(rule.pattern, filePath)) {
          return true
        }
      } else if (rule.type === 'path') {
        if (filePath.startsWith(rule.pattern)) {
          return true
        }
      } else if (rule.type === 'regex') {
        try {
          const regex = new RegExp(rule.pattern)
          if (regex.test(filePath)) return true
        } catch {}
      }
    }
    return false
  }

  // 开始增量索引
  async startIndexing(onProgress?: (current: number, total: number, filePath: string) => void): Promise<void> {
    if (this.isIndexing) return

    this.isIndexing = true
    this.stopRequested = false
    this.setStatus('indexing')

    try {
      const folders = this.listFolders().filter(f => f.enabled)
      const allFiles: string[] = []

      // 收集所有需要索引的文件
      for (const folder of folders) {
        if (this.stopRequested) break
        const files = await this.scanFolder(folder.path)
        allFiles.push(...files)
      }

      const total = allFiles.length
      let current = 0

      this.updateProgress(0, total, '')

      for (const filePath of allFiles) {
        if (this.stopRequested) break

        current++
        if (current % 10 === 0 || current === total) {
          onProgress?.(current, total, filePath)
          this.updateProgress(current, total, filePath)
        }

        try {
          await this.indexFile(filePath)
        } catch (err) {
          console.error('索引失败:', filePath, err)
        }

        // 让出事件循环
        await new Promise(r => setTimeout(r, 0))
      }

      const now = Date.now()
      getDb().prepare('UPDATE index_status SET last_indexed_at = ? WHERE id = 1').run(now)

    } finally {
      this.isIndexing = false
      this.setStatus(this.stopRequested ? 'idle' : 'idle')
      this.restartWatcher()
    }
  }

  stopIndexing(): void {
    this.stopRequested = true
  }

  // 重建索引
  async rebuildIndex(onProgress?: (current: number, total: number, filePath: string) => void): Promise<void> {
    const db = getDb()
    this.setStatus('rebuilding')

    // 清空现有索引
    db.prepare('DELETE FROM documents').run()

    await this.startIndexing(onProgress)
  }

  private setStatus(status: IndexStatus) {
    this.status = status
    getDb().prepare('UPDATE index_status SET status = ? WHERE id = 1').run(status)
  }

  private updateProgress(current: number, total: number, currentFile: string) {
    getDb().prepare(`
      UPDATE index_status SET indexed_count = ?, total_count = ? WHERE id = 1
    `).run(current, total)
  }

  private async scanFolder(folderPath: string): Promise<string[]> {
    const results: string[] = []
    const self = this

    async function walk(dir: string) {
      let entries: fs.Dirent[]
      try {
        entries = await fs.promises.readdir(dir, { withFileTypes: true })
      } catch {
        return
      }

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)

        if (self.isExcluded(fullPath)) continue

        if (entry.isDirectory()) {
          await walk(fullPath)
        } else if (entry.isFile()) {
          const ext = getFileExtension(fullPath)
          if (parserRegistry.hasExtension(ext)) {
            results.push(fullPath)
          }
        }
      }
    }

    await walk(folderPath)
    return results
  }

  // 索引单个文件（增量）
  async indexFile(filePath: string): Promise<boolean> {
    const db = getDb()
    const ext = getFileExtension(filePath)

    if (!parserRegistry.hasExtension(ext)) return false
    if (this.isExcluded(filePath)) return false

    let stat: fs.Stats
    try {
      stat = await fs.promises.stat(filePath)
    } catch {
      return false
    }

    // 检查是否已有且未变更
    const existing = db.prepare('SELECT * FROM documents WHERE file_path = ?').get(filePath) as any
    if (existing && existing.last_modified === stat.mtimeMs) {
      return false // 未变更，跳过
    }

    // 解析文件
    const parser = parserRegistry.getByExtension(ext)!
    let parseResult
    try {
      parseResult = await parser.parse(filePath)
    } catch (err) {
      console.error('解析失败:', filePath, err)
      return false
    }

    const now = Date.now()
    const fileName = getFileName(filePath)
    const fileType = parser.fileType

    const tx = db.transaction(() => {
      if (existing) {
        // 更新
        db.prepare(`
          UPDATE documents SET
            file_name = ?, file_type = ?, file_size = ?, last_modified = ?, indexed_at = ?
          WHERE id = ?
        `).run(fileName, fileType, stat.size, stat.mtimeMs, now, existing.id)

        // 更新 FTS 内容
        db.prepare(`
          INSERT INTO documents_fts(documents_fts, rowid, content, file_name)
          VALUES ('delete', ?, '', ?)
        `).run(existing.id, fileName)

        db.prepare(`
          INSERT INTO documents_fts(rowid, content, file_name)
          VALUES (?, ?, ?)
        `).run(existing.id, parseResult.content, fileName)
      } else {
        // 新增
        const info = db.prepare(`
          INSERT INTO documents (file_path, file_name, file_type, file_size, last_modified, created_at, indexed_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(filePath, fileName, fileType, stat.size, stat.mtimeMs, now, now)

        const docId = info.lastInsertRowid as number

        db.prepare(`
          INSERT INTO documents_fts(rowid, content, file_name)
          VALUES (?, ?, ?)
        `).run(docId, parseResult.content, fileName)
      }
    })

    tx()
    return true
  }

  // 删除文件索引
  removeFile(filePath: string): void {
    const db = getDb()
    db.prepare('DELETE FROM documents WHERE file_path = ?').run(filePath)
  }

  // 启动文件监听
  startWatcher() {
    if (this.watcher) return

    const folders = this.listFolders().filter(f => f.enabled)
    if (folders.length === 0) return

    const paths = folders.map(f => f.path)
    const extensions = parserRegistry.listExtensions()

    this.watcher = chokidar.watch(paths, {
      ignored: /(^|[\/\\])\../, // 忽略隐藏文件
      persistent: true,
      ignoreInitial: true,
      depth: undefined,
    })

    this.watcher
      .on('add', (filePath) => {
        const ext = getFileExtension(filePath)
        if (extensions.includes(ext.toLowerCase()) && !this.isExcluded(filePath)) {
          this.indexFile(filePath)
        }
      })
      .on('change', (filePath) => {
        const ext = getFileExtension(filePath)
        if (extensions.includes(ext.toLowerCase()) && !this.isExcluded(filePath)) {
          this.indexFile(filePath)
        }
      })
      .on('unlink', (filePath) => {
        this.removeFile(filePath)
      })
  }

  stopWatcher() {
    if (this.watcher) {
      this.watcher.close()
      this.watcher = null
    }
  }

  restartWatcher() {
    this.stopWatcher()
    this.startWatcher()
  }

  // 获取文件内容用于预览
  getDocumentContent(filePath: string): { content: string; fileType: string } | null {
    const db = getDb()
    const doc = db.prepare('SELECT id, file_type FROM documents WHERE file_path = ?').get(filePath) as any

    if (!doc) return null

    const ftsRow = db.prepare('SELECT content FROM documents_fts WHERE rowid = ?').get(doc.id) as any

    return {
      content: ftsRow?.content || '',
      fileType: doc.file_type,
    }
  }
}

export const indexEngine = new IndexEngine()
