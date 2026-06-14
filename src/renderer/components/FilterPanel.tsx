import type { FileType } from '@shared/types'
import styles from './FilterPanel.module.css'

interface Props {
  fileTypes: FileType[]
  onToggleType: (type: FileType) => void
  fuzzy: boolean
  onToggleFuzzy: () => void
  prefix: boolean
  onTogglePrefix: () => void
}

const typeLabels: Record<FileType, string> = {
  txt: 'TXT',
  markdown: 'Markdown',
  pdf: 'PDF',
  docx: 'Word',
  unknown: '其他',
}

export default function FilterPanel({
  fileTypes,
  onToggleType,
  fuzzy,
  onToggleFuzzy,
  prefix,
  onTogglePrefix,
}: Props) {
  const types: FileType[] = ['txt', 'markdown', 'pdf', 'docx']

  return (
    <div className={styles.panel}>
      <div className={styles.group}>
        <span className={styles.label}>类型:</span>
        {types.map((type) => (
          <button
            key={type}
            className={`${styles.tag} ${fileTypes.includes(type) ? styles.tagActive : ''}`}
            onClick={() => onToggleType(type)}
          >
            {typeLabels[type]}
          </button>
        ))}
      </div>

      <div className={styles.group}>
        <button
          className={`${styles.toggle} ${fuzzy ? styles.toggleActive : ''}`}
          onClick={onToggleFuzzy}
          title="模糊匹配"
        >
          模糊
        </button>
        <button
          className={`${styles.toggle} ${prefix ? styles.toggleActive : ''}`}
          onClick={onTogglePrefix}
          title="前缀匹配"
        >
          前缀
        </button>
      </div>
    </div>
  )
}
