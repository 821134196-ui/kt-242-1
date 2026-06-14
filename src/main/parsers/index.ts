import { parserRegistry } from '@shared/parser-interface'
import { TxtParser } from './txt-parser'
import { MarkdownParser } from './markdown-parser'
import { PdfParser } from './pdf-parser'
import { DocxParser } from './docx-parser'

// 注册内置解析器
export function registerBuiltinParsers() {
  parserRegistry.register(new TxtParser())
  parserRegistry.register(new MarkdownParser())
  parserRegistry.register(new PdfParser())
  parserRegistry.register(new DocxParser())
}

// 扩展点：新增文件格式只需新建一个 parser 文件并在此注册
// 示例：
// import { EpubParser } from './epub-parser'
// parserRegistry.register(new EpubParser())
