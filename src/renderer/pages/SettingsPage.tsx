import { useState, useEffect } from 'react'
import type { AppSettings, IndexFolder, ExcludeRule, IndexStats } from '@shared/types'
import { formatFileSize } from '@shared/utils'
import styles from './SettingsPage.module.css'

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [folders, setFolders] = useState<IndexFolder[]>([])
  const [excludes, setExcludes] = useState<ExcludeRule[]>([])
  const [stats, setStats] = useState<IndexStats | null>(null)
  const [newExclude, setNewExclude] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [s, f, e, st] = await Promise.all([
      window.electronAPI.getSettings(),
      window.electronAPI.listFolders(),
      window.electronAPI.listExcludes(),
      window.electronAPI.getIndexStats(),
    ])
    setSettings(s)
    setFolders(f)
    setExcludes(e)
    setStats(st)
  }

  const handleAddFolder = async () => {
    // 简化：直接用硬编码路径演示
    // 实际项目中使用 dialog.showOpenDialog
    const path = prompt('请输入文件夹路径：')
    if (!path) return
    await window.electronAPI.addFolder(path)
    loadData()
  }

  const handleRemoveFolder = async (id: number) => {
    if (!confirm('确定移除此索引文件夹？')) return
    await window.electronAPI.removeFolder(id)
    loadData()
  }

  const handleAddExclude = async () => {
    if (!newExclude.trim()) return
    await window.electronAPI.addExclude(newExclude.trim(), 'glob')
    setNewExclude('')
    loadData()
  }

  const handleRemoveExclude = async (id: number) => {
    await window.electronAPI.removeExclude(id)
    loadData()
  }

  const handleRebuild = async () => {
    if (!confirm('确定重建索引？这可能需要一些时间。')) return
    await window.electronAPI.rebuildIndex()
    alert('索引重建已开始')
  }

  if (!settings || !stats) {
    return <div className={styles.page}><div className={styles.loading}>加载中...</div></div>
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>设置</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>索引状态</h2>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.totalDocuments}</div>
            <div className={styles.statLabel}>文档总数</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{formatFileSize(stats.totalSize)}</div>
            <div className={styles.statLabel}>文档总大小</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{formatFileSize(stats.indexSize)}</div>
            <div className={styles.statLabel}>索引大小</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.status}</div>
            <div className={styles.statLabel}>索引状态</div>
          </div>
        </div>
        <div className={styles.actionRow}>
          <button className={styles.primaryBtn} onClick={handleRebuild}>
            重建索引
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>索引文件夹</h2>
        <div className={styles.folderList}>
          {folders.length === 0 ? (
            <div className={styles.emptyText}>还没有添加索引文件夹</div>
          ) : (
            folders.map((folder) => (
              <div key={folder.id} className={styles.folderItem}>
                <div className={styles.folderPath}>{folder.path}</div>
                <button
                  className={styles.removeBtn}
                  onClick={() => handleRemoveFolder(folder.id)}
                >
                  移除
                </button>
              </div>
            ))
          )}
        </div>
        <button className={styles.secondaryBtn} onClick={handleAddFolder}>
          + 添加文件夹
        </button>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>排除规则</h2>
        <div className={styles.excludeList}>
          {excludes.length === 0 ? (
            <div className={styles.emptyText}>暂无排除规则</div>
          ) : (
            excludes.map((rule) => (
              <div key={rule.id} className={styles.excludeItem}>
                <span className={styles.excludePattern}>{rule.pattern}</span>
                <span className={styles.excludeType}>{rule.type}</span>
                <button
                  className={styles.removeBtn}
                  onClick={() => handleRemoveExclude(rule.id)}
                >
                  删除
                </button>
              </div>
            ))
          )}
        </div>
        <div className={styles.addExcludeRow}>
          <input
            type="text"
            value={newExclude}
            onChange={(e) => setNewExclude(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddExclude()}
            placeholder="输入 glob 模式，如 *.tmp、node_modules"
            className={styles.input}
          />
          <button className={styles.secondaryBtn} onClick={handleAddExclude}>
            添加
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>关于</h2>
        <p className={styles.aboutText}>
          Local Knowledge Base 是一个纯本地的全文检索工具，所有数据都存储在您的电脑上，
          不会上传到任何云端服务器。
        </p>
      </section>
    </div>
  )
}
