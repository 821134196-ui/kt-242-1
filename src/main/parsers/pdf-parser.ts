import * as fs from 'fs'
import type { IDocumentParser } from '@shared/parser-interface'
import type { ParseResult } from '@shared/types'
import type { FileType } from '@shared/types'

// 动态引入，避免构建时找不到
let pdfParse: any = null

function getPdfParse() {
  if (!pdfParse) {
    try {
      pdfParse = require('pdf-parse')
    } catch (e) {
      throw new Error('pdf-parse 未安装，无法解析 PDF 文件')
    }
  }
  return pdfParse
}

export class PdfParser implements IDocumentParser {
  readonly name = 'pdf'
  readonly extensions = ['.pdf']
  readonly fileType: FileType = 'pdf'

  async parse(filePath: string): Promise<ParseResult> {
    const dataBuffer = await fs.promises.readFile(filePath)
    const data = await getPdfParse()(dataBuffer)

    return {
      content: data.text || '',
      title: data.info?.Title || undefined,
      metadata: {
        pages: data.numpages,
        info: data.info || {},
      },
    }
  }

  parseSync(filePath: string): ParseResult {
    // PDF 没有真正的同步解析，返回空内容占位
    // 实际使用时应调用 parse
    const content = ''
    return { content, title: undefined }
  }
}
