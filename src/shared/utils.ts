// 通用工具函数

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getFileExtension(filePath: string): string {
  const idx = filePath.lastIndexOf('.')
  return idx >= 0 ? filePath.slice(idx).toLowerCase() : ''
}

export function getFileName(filePath: string): string {
  const idx = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'))
  return idx >= 0 ? filePath.slice(idx + 1) : filePath
}

// 简易的高亮片段提取
export function extractSnippet(
  content: string,
  query: string,
  radius: number = 80,
  maxSnippets: number = 3
): { snippet: string; offsets: [number, number][] } {
  const lowerContent = content.toLowerCase()
  const lowerQuery = query.toLowerCase()
  const offsets: [number, number][] = []
  let snippet = ''

  let idx = lowerContent.indexOf(lowerQuery)
  if (idx === -1) {
    // 找不到时返回开头
    snippet = content.slice(0, radius * 2)
    return { snippet, offsets: [] }
  }

  const start = Math.max(0, idx - radius)
  const end = Math.min(content.length, idx + query.length + radius)

  snippet = (start > 0 ? '…' : '') + content.slice(start, end) + (end < content.length ? '…' : '')

  // 计算在 snippet 中的偏移
  let searchFrom = start > 0 ? 1 : 0
  const snippetLower = snippet.toLowerCase()
  while (offsets.length < maxSnippets) {
    const found = snippetLower.indexOf(lowerQuery, searchFrom)
    if (found === -1) break
    offsets.push([found, found + query.length])
    searchFrom = found + 1
  }

  return { snippet, offsets }
}

// 简单 glob 匹配
export function matchGlob(pattern: string, str: string): boolean {
  const regexStr = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.')
  return new RegExp('^' + regexStr + '$').test(str)
}
