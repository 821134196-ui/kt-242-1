import type { ParseResult, FileType } from './types'

// 解析器插件接口
// 新增文件格式时：
// 1. 实现 IDocumentParser 接口
// 2. 在 parserRegistry 中注册
// 3. 在 FileType 类型中添加新类型（可选）
export interface IDocumentParser {
  // 解析器名称（唯一标识）
  readonly name: string

  // 支持的文件扩展名（小写，含点号）
  readonly extensions: string[]

  // 对应的文件类型
  readonly fileType: FileType

  // 解析文件，返回文本内容
  parse(filePath: string): Promise<ParseResult>

  // 同步解析（可选，用于快速预览）
  parseSync?(filePath: string): ParseResult
}

// 解析器注册表
export class ParserRegistry {
  private parsers: Map<string, IDocumentParser> = new Map()
  private extMap: Map<string, IDocumentParser> = new Map()

  register(parser: IDocumentParser): void {
    this.parsers.set(parser.name, parser)
    for (const ext of parser.extensions) {
      this.extMap.set(ext.toLowerCase(), parser)
    }
  }

  unregister(name: string): void {
    const parser = this.parsers.get(name)
    if (parser) {
      for (const ext of parser.extensions) {
        this.extMap.delete(ext.toLowerCase())
      }
      this.parsers.delete(name)
    }
  }

  getByExtension(ext: string): IDocumentParser | undefined {
    return this.extMap.get(ext.toLowerCase())
  }

  getByName(name: string): IDocumentParser | undefined {
    return this.parsers.get(name)
  }

  hasExtension(ext: string): boolean {
    return this.extMap.has(ext.toLowerCase())
  }

  listExtensions(): string[] {
    return Array.from(this.extMap.keys())
  }

  listParsers(): IDocumentParser[] {
    return Array.from(this.parsers.values())
  }

  // 根据文件路径推断文件类型
  getFileType(filePath: string): FileType {
    const ext = '.' + filePath.split('.').pop()?.toLowerCase()
    const parser = this.extMap.get(ext)
    return parser?.fileType || 'unknown'
  }
}

// 全局单例
export const parserRegistry = new ParserRegistry()
