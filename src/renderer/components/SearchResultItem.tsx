import type { SearchResult, FileType } from '@shared/types'
import { formatFileSize, formatDate } from '@shared/utils'
import styles from './SearchResultItem.module.css'

interface Props {
  result: SearchResult
  onClick: () => void
}

const typeColors: Record<FileType, string> = {
  txt: '#3498db',
  markdown: '#2ecc71',
  pdf: '#e74c3c',
  docx: '#2980b9',
  unknown: '#7f8c8d',
}

const typeLabels: Record<FileType, string> = {
  txt: 'TXT',
  markdown: 'MD',
  pdf: 'PDF',
  docx: 'DOCX',
  unknown: '?',
}

function renderSnippet(snippet: string, offsets: [number, number][]) {
  if (offsets.length === 0) return snippet

  const parts: JSX.Element[] = []
  let lastEnd = 0

  for (let i = 0; i < offsets.length; i++) {
    const [start, end] = offsets[i]
    if (start > lastEnd) {
      parts.push(<span key={`text-${i}`}>{snippet.slice(lastEnd, start)}</span>)
    }
    parts.push(
      <mark key={`hl-${i}`} className={styles.highlight}>
        {snippet.slice(start, end)}
      </mark>
    )
    lastEnd = end
  }

  if (lastEnd < snippet.length) {
    parts.push(<span key="text-end">{snippet.slice(lastEnd)}</span>)
  }

  return parts
}

export default function SearchResultItem({ result, onClick }: Props) {
  const color = typeColors[result.fileType] || typeColors.unknown
  const label = typeLabels[result.fileType] || '?'

  return (
    <div className={styles.item} onClick={onClick}>
      <div className={styles.icon} style={{ background: color + '20', color }}>
        {label}
      </div>
      <div className={styles.info}>
        <div className={styles.titleRow}>
          <span className={styles.title}>{result.fileName}</span>
          <span className={styles.meta}>
            {formatFileSize(result.fileSize)} · {formatDate(result.lastModified)}
          </span>
        </div>
        <div className={styles.path} title={result.filePath}>
          {result.filePath}
        </div>
        {result.snippet && (
          <div className={styles.snippet}>
            {renderSnippet(result.snippet, result.highlightOffsets)}
          </div>
        )}
      </div>
    </div>
  )
}
