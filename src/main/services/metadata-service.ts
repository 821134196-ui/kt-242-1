import { getDb } from '../db'
import type { Tag, Favorite, RecentItem } from '@shared/types'

// 标签管理
export class TagService {
  list(): Tag[] {
    const db = getDb()
    const rows = db.prepare('SELECT * FROM tags ORDER BY name').all() as any[]
    return rows.map(r => ({
      id: r.id,
      name: r.name,
      color: r.color,
      createdAt: r.created_at,
    }))
  }

  create(name: string, color?: string): Tag {
    const db = getDb()
    const now = Date.now()
    const info = db.prepare(
      'INSERT OR IGNORE INTO tags (name, color, created_at) VALUES (?, ?, ?)'
    ).run(name, color || null, now)

    if (info.changes === 0) {
      const existing = db.prepare('SELECT * FROM tags WHERE name = ?').get(name) as any
      return {
        id: existing.id,
        name: existing.name,
        color: existing.color,
        createdAt: existing.created_at,
      }
    }

    return {
      id: info.lastInsertRowid as number,
      name,
      color: color || undefined,
      createdAt: now,
    }
  }

  delete(id: number): void {
    const db = getDb()
    db.prepare('DELETE FROM tags WHERE id = ?').run(id)
  }

  assign(documentId: number, tagId: number): void {
    const db = getDb()
    const now = Date.now()
    db.prepare(
      'INSERT OR IGNORE INTO document_tags (document_id, tag_id, created_at) VALUES (?, ?, ?)'
    ).run(documentId, tagId, now)
  }

  unassign(documentId: number, tagId: number): void {
    const db = getDb()
    db.prepare(
      'DELETE FROM document_tags WHERE document_id = ? AND tag_id = ?'
    ).run(documentId, tagId)
  }

  getDocumentTags(documentId: number): Tag[] {
    const db = getDb()
    const rows = db.prepare(`
      SELECT t.* FROM tags t
      JOIN document_tags dt ON dt.tag_id = t.id
      WHERE dt.document_id = ?
      ORDER BY t.name
    `).all(documentId) as any[]

    return rows.map(r => ({
      id: r.id,
      name: r.name,
      color: r.color,
      createdAt: r.created_at,
    }))
  }

  getTagDocuments(tagId: number): any[] {
    const db = getDb()
    return db.prepare(`
      SELECT d.* FROM documents d
      JOIN document_tags dt ON dt.document_id = d.id
      WHERE dt.tag_id = ?
      ORDER BY d.last_modified DESC
    `).all(tagId)
  }
}

// 收藏管理
export class FavoriteService {
  list(limit = 50): Favorite[] {
    const db = getDb()
    const rows = db.prepare(
      'SELECT * FROM favorites ORDER BY created_at DESC LIMIT ?'
    ).all(limit) as any[]

    return rows.map(r => ({
      id: r.id,
      documentId: r.document_id,
      filePath: r.file_path,
      createdAt: r.created_at,
    }))
  }

  add(filePath: string, documentId?: number): Favorite {
    const db = getDb()
    const now = Date.now()

    const existing = db.prepare('SELECT * FROM favorites WHERE file_path = ?').get(filePath) as any
    if (existing) {
      return {
        id: existing.id,
        documentId: existing.document_id,
        filePath: existing.file_path,
        createdAt: existing.created_at,
      }
    }

    const info = db.prepare(
      'INSERT INTO favorites (document_id, file_path, created_at) VALUES (?, ?, ?)'
    ).run(documentId || null, filePath, now)

    return {
      id: info.lastInsertRowid as number,
      documentId: documentId || 0,
      filePath,
      createdAt: now,
    }
  }

  remove(filePath: string): void {
    const db = getDb()
    db.prepare('DELETE FROM favorites WHERE file_path = ?').run(filePath)
  }

  check(filePath: string): boolean {
    const db = getDb()
    const row = db.prepare('SELECT id FROM favorites WHERE file_path = ?').get(filePath) as any
    return !!row
  }
}

// 最近打开
export class RecentService {
  list(limit = 20): RecentItem[] {
    const db = getDb()
    const rows = db.prepare(
      'SELECT * FROM recent ORDER BY opened_at DESC LIMIT ?'
    ).all(limit) as any[]

    return rows.map(r => ({
      id: r.id,
      documentId: r.document_id,
      filePath: r.file_path,
      openedAt: r.opened_at,
    }))
  }

  add(filePath: string, documentId?: number): void {
    const db = getDb()
    const now = Date.now()

    // 如果已有，更新时间
    const existing = db.prepare('SELECT id FROM recent WHERE file_path = ?').get(filePath) as any
    if (existing) {
      db.prepare('UPDATE recent SET opened_at = ? WHERE id = ?').run(now, existing.id)
      return
    }

    db.prepare(
      'INSERT INTO recent (document_id, file_path, opened_at) VALUES (?, ?, ?)'
    ).run(documentId || null, filePath, now)

    // 只保留最近 100 条
    db.prepare(`
      DELETE FROM recent WHERE id NOT IN (
        SELECT id FROM recent ORDER BY opened_at DESC LIMIT 100
      )
    `).run()
  }

  clear(): void {
    const db = getDb()
    db.prepare('DELETE FROM recent').run()
  }
}

export const tagService = new TagService()
export const favoriteService = new FavoriteService()
export const recentService = new RecentService()
