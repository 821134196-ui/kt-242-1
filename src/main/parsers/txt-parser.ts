import * as fs from 'fs'
import type { IDocumentParser } from '@shared/parser-interface'
import type { ParseResult } from '@shared/types'
import type { FileType } from '@shared/types'

export class TxtParser implements IDocumentParser {
  readonly name = 'txt'
  readonly extensions = ['.txt', '.log', '.csv', '.json', '.xml', '.yaml', '.yml', '.ini', '.conf']
  readonly fileType: FileType = 'txt'

  async parse(filePath: string): Promise<ParseResult> {
    const content = await fs.promises.readFile(filePath, 'utf-8')
    return {
      content,
      title: this.extractTitle(content),
    }
  }

  parseSync(filePath: string): ParseResult {
    const content = fs.readFileSync(filePath, 'utf-8')
    return {
      content,
      title: this.extractTitle(content),
    }
  }

  private extractTitle(content: string): string | undefined {
    const firstLine = content.split('\n').find(l => l.trim())
    return firstLine?.trim().slice(0, 100) || undefined
  }
}
