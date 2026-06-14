import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!db) {
    const dbPath = path.join(app.getPath('userData'), 'knowledge.db')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    initSchema(db)
  }
  return db
}

function initSchema(db: Database.Database) {
  const stmt = db.transaction(() => {
    // 文档表
    db.exec(`
      CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_path TEXT UNIQUE NOT NULL,
        file_name TEXT NOT NULL,
        file_type TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        last_modified INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        indexed_at INTEGER,
        content_hash TEXT
      )
    `)

    // FTS5 全文索引虚拟表
    db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts5(
        content,
        file_name,
        content=documents,
        content_rowid=id,
        tokenize='unicode61'
      )
    `)

    // FTS 触发器 - 同步文档内容到全文索引
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS documents_ai AFTER INSERT ON documents BEGIN
        INSERT INTO documents_fts(rowid, content, file_name)
        VALUES (new.id, '', new.file_name);
      END;

      CREATE TRIGGER IF NOT EXISTS documents_ad AFTER DELETE ON documents BEGIN
        INSERT INTO documents_fts(documents_fts, rowid, content, file_name)
        VALUES ('delete', old.id, '', old.file_name);
      END;

      CREATE TRIGGER IF NOT EXISTS documents_au AFTER UPDATE OF file_name ON documents BEGIN
        INSERT INTO documents_fts(documents_fts, rowid, content, file_name)
        VALUES ('delete', old.id, '', old.file_name);
        INSERT INTO documents_fts(rowid, content, file_name)
        VALUES (new.id, '', new.file_name);
      END;
    `)

    // 标签表
    db.exec(`
      CREATE TABLE IF NOT EXISTS tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        color TEXT,
        created_at INTEGER NOT NULL
      )
    `)

    // 文档-标签关联表
    db.exec(`
      CREATE TABLE IF NOT EXISTS document_tags (
        document_id INTEGER NOT NULL,
        tag_id INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (document_id, tag_id),
        FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      )
    `)

    // 收藏表
    db.exec(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        document_id INTEGER,
        file_path TEXT UNIQUE NOT NULL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE SET NULL
      )
    `)

    // 最近打开
    db.exec(`
      CREATE TABLE IF NOT EXISTS recent (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        document_id INTEGER,
        file_path TEXT NOT NULL,
        opened_at INTEGER NOT NULL,
        FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE SET NULL
      )
    `)

    // 索引文件夹
    db.exec(`
      CREATE TABLE IF NOT EXISTS index_folders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        path TEXT UNIQUE NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL
      )
    `)

    // 排除规则
    db.exec(`
      CREATE TABLE IF NOT EXISTS exclude_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pattern TEXT NOT NULL,
        type TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    `)

    // 索引状态
    db.exec(`
      CREATE TABLE IF NOT EXISTS index_status (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        status TEXT NOT NULL DEFAULT 'idle',
        last_indexed_at INTEGER,
        indexed_count INTEGER DEFAULT 0,
        total_count INTEGER DEFAULT 0
      )
    `)

    // 确保有一行索引状态
    const row = db.prepare('SELECT id FROM index_status WHERE id = 1').get()
    if (!row) {
      db.prepare('INSERT INTO index_status (id, status) VALUES (1, ?)').run('idle')
    }
  })
  stmt()
}

export function closeDb() {
  if (db) {
    db.close()
    db = null
  }
}
