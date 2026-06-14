import styles from './TextPreview.module.css'

interface Props {
  content: string
  fileType: string
}

export default function TextPreview({ content, fileType }: Props) {
  const lines = content.split('\n')

  return (
    <div className={styles.container}>
      <pre className={styles.pre}>
        <code>
          {lines.map((line, i) => (
            <div key={i} className={styles.line}>
              <span className={styles.lineNo}>{i + 1}</span>
              <span className={styles.lineContent}>{line || ' '}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}
