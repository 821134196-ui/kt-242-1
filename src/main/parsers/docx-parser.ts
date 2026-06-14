import * as fs from 'fs'
import type { IDocumentParser } from '@shared/parser-interface'
import type { ParseResult } from '@shared/types'
import type { FileType } from '@shared/types'

let mammoth: any = null

function getMammoth() {
  if (!mammoth) {
    try {
      mammoth = require('mammoth')
    } catch (e) {
      throw new Error('mammoth 未安装，无法解析 DOCX 文件')
    }
  }
  return mammoth
}

export class DocxParser implements IDocumentParser {
  readonly name = 'docx'
  readonly extensions = ['.docx']
  readonly fileType: FileType = 'docx'

  async parse(filePath: string): Promise<ParseResult> {
    const dataBuffer = await fs.promises.readFile(filePath)
    const result = await getMammoth().extractRawText({ buffer: dataBuffer })

    // 尝试获取标题（第一段）
    const text = result.value || ''
    const firstParagraph = text.split('\n\n').find((p: string) => p.trim())

    return {
      content: text,
      title: firstParagraph?.trim().slice(0, 100) || undefined,
      metadata: {
        messages: result.messages || [],
      },
    }
  }

  parseSync(filePath: string): ParseResult {
    return { content: '', title: undefined }
  }
}
