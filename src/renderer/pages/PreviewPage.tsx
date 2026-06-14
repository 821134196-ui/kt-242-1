import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import MarkdownPreview from '../components/MarkdownPreview'
import TextPreview from '../components/TextPreview'
import styles from './PreviewPage.module.css'

export default function PreviewPage() {
  const [searchParams] = useSearchParams()
  const filePath = searchParams.get('file') || ''
  const [content, setContent] = useState('')
  const [fileType, setFileType] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (filePath) {
      loadContent()
    }
  }, [filePath])

  const loadContent = async () => {
    setLoading(true)
    try {
      const result = await window.electronAPI.getDocumentContent(filePath)
      if (result) {
        setContent(result.content)
        setFileType(result.fileType)
      }
    } finally {
      setLoading(false)
    }
  }

  const renderPreview = () => {
    if (loading) {
      return <div className={styles.loading}>加载中...</div>
    }

    if (!content) {
      return <div className={styles.empty}>暂无内容</div>
    }

    switch (fileType) {
      case 'markdown':
        return <MarkdownPreview content={content} />
      case 'txt':
      case 'pdf':
      case 'docx':
      default:
        return <TextPreview content={content} fileType={fileType} />
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.fileInfo}>
          <span className={styles.fileType}>{fileType.toUpperCase()}</span>
          <span className={styles.fileName}>{filePath.split(/[\\/]/).pop() || '预览'}</span>
        </div>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={() => window.electronAPI.openPath(filePath)}>
            打开原文件
          </button>
          <button
            className={styles.actionBtn}
            onClick={() => window.electronAPI.showInFolder(filePath)}
          >
            所在位置
          </button>
        </div>
      </div>
      <div className={styles.previewContent}>
        {renderPreview()}
      </div>
    </div>
  )
}
