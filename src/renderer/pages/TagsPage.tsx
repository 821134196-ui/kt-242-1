import { useState, useEffect } from 'react'
import type { Tag } from '@shared/types'
import styles from './TagsPage.module.css'

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([])
  const [newTagName, setNewTagName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTags()
  }, [])

  const loadTags = async () => {
    setLoading(true)
    try {
      const data = await window.electronAPI.listTags()
      setTags(data)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!newTagName.trim()) return
    await window.electronAPI.createTag(newTagName.trim())
    setNewTagName('')
    loadTags()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除此标签？')) return
    await window.electronAPI.deleteTag(id)
    loadTags()
  }

  if (loading) {
    return <div className={styles.page}><div className={styles.loading}>加载中...</div></div>
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>标签</h1>

      <div className={styles.createRow}>
        <input
          type="text"
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          placeholder="输入标签名称..."
          className={styles.input}
        />
        <button className={styles.createBtn} onClick={handleCreate}>
          创建标签
        </button>
      </div>

      {tags.length === 0 ? (
        <div className={styles.empty}>暂无标签，创建第一个标签吧</div>
      ) : (
        <div className={styles.tagGrid}>
          {tags.map((tag) => (
            <div key={tag.id} className={styles.tagCard}>
              <div className={styles.tagHeader}>
                <span
                  className={styles.tagColor}
                  style={{ background: tag.color || 'var(--accent-primary)' }}
                />
                <span className={styles.tagName}>{tag.name}</span>
              </div>
              <button
                className={styles.deleteBtn}
                onClick={() => handleDelete(tag.id)}
                title="删除标签"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
