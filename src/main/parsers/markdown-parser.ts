import * as fs from 'fs'
import type { IDocumentParser } from '@shared/parser-interface'
import type { ParseResult } from '@shared/types'
import type { FileType } from '@shared/types'

export class MarkdownParser implements IDocumentParser {
  readonly name = 'markdown'
  readonly extensions = ['.md', '.markdown', '.mdx']
  readonly fileType: FileType = 'markdown'

  async parse(filePath: string): Promise<ParseResult> {
    const content = await fs.promises.readFile(filePath, 'utf-8')
    return {
      content,
      title: this.extractTitle(content),
      metadata: this.parseFrontMatter(content),
    }
  }

  parseSync(filePath: string): ParseResult {
    const content = fs.readFileSync(filePath, 'utf-8')
    return {
      content,
      title: this.extractTitle(content),
      metadata: this.parseFrontMatter(content),
    }
  }

  private extractTitle(content: string): string | undefined {
    // 先尝试从 front matter 取 title
    const fm = this.parseFrontMatter(content)
    if (fm?.title) return String(fm.title)

    // 再尝试一级标题
    const match = content.match(/^#\s+(.+)$/m)
    if (match) return match[1].trim()

    return undefined
  }

  private parseFrontMatter(content: string): Record<string, any> | undefined {
    const match = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/)
    if (!match) return undefined

    const result: Record<string, any> = {}
    const lines = match[1].split('\n')
    for (const line of lines) {
      const idx = line.indexOf(':')
      if (idx > 0) {
        const key = line.slice(0, idx).trim()
        const value = line.slice(idx + 1).trim()
        if (key && value) {
          result[key] = value.replace(/^['"]|['"]$/g, '')
        }
      }
    }
    return Object.keys(result).length > 0 ? result : undefined
  }
}
