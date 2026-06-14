import { marked } from 'marked'
import { useEffect, useRef } from 'react'
import styles from './MarkdownPreview.module.css'

interface Props {
  content: string
}

export default function MarkdownPreview({ content }: Props) {
  const html = marked.parse(content) as string

  return (
    <div
      className={`${styles.markdown} markdown-body`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
