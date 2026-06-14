import { useState, useEffect } from 'react'
import type { RecentItem } from '@shared/types'
import { formatDate, getFileName } from '@shared/utils'
import styles from './RecentPage.module.css'

export default function RecentPage() {
  const [items, setItems] = useState<RecentItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecent()
  }, [])

  const loadRecent = async () => {
    setLoading(true)
    try {
      const data = await window.electronAPI.listRecent(50)
      setItems(data)
    } finally {
      setLoading(false)
    }
  }

  const handleOpen = async (item: RecentItem) => {
    await window.electronAPI.openPath(item.filePath)
  }

  const handleClear = async () => {
    if (!confirm('确定清空最近打开记录？')) return
    await window.electronAPI.clearRecent()
    loadRecent()
  }

  if (loading) {
    return <div className={styles.page}><div className={styles.loading}>加载中...</div></div>
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>最近打开</h1>
        {items.length > 0 && (
          <button className={styles.clearBtn} onClick={handleClear}>
            清空记录
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>暂无最近打开的文档</div>
      ) : (
        <div className={styles.list}>
          {items.map((item) => (
            <div
              key={item.id}
              className={styles.item}
              onClick={() => handleOpen(item)}
            >
              <div className={styles.itemInfo}>
                <div className={styles.itemName}>{getFileName(item.filePath)}</div>
                <div className={styles.itemPath}>{item.filePath}</div>
              </div>
              <div className={styles.itemTime}>{formatDate(item.openedAt)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
