import { useState, useEffect } from 'react'
import type { Favorite } from '@shared/types'
import { formatDate, getFileName } from '@shared/utils'
import styles from './FavoritesPage.module.css'

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFavorites()
  }, [])

  const loadFavorites = async () => {
    setLoading(true)
    try {
      const data = await window.electronAPI.listFavorites(50)
      setFavorites(data)
    } finally {
      setLoading(false)
    }
  }

  const handleOpen = async (item: Favorite) => {
    await window.electronAPI.addRecent(item.filePath, item.documentId || undefined)
    await window.electronAPI.openPath(item.filePath)
  }

  const handleRemove = async (e: React.MouseEvent, filePath: string) => {
    e.stopPropagation()
    await window.electronAPI.removeFavorite(filePath)
    loadFavorites()
  }

  if (loading) {
    return <div className={styles.page}><div className={styles.loading}>加载中...</div></div>
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>收藏</h1>

      {favorites.length === 0 ? (
        <div className={styles.empty}>暂无收藏</div>
      ) : (
        <div className={styles.list}>
          {favorites.map((item) => (
            <div
              key={item.id}
              className={styles.item}
              onClick={() => handleOpen(item)}
            >
              <div className={styles.itemInfo}>
                <div className={styles.itemName}>{getFileName(item.filePath)}</div>
                <div className={styles.itemPath}>{item.filePath}</div>
                <div className={styles.itemMeta}>收藏于 {formatDate(item.createdAt)}</div>
              </div>
              <button
                className={styles.removeBtn}
                onClick={(e) => handleRemove(e, item.filePath)}
                title="取消收藏"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
