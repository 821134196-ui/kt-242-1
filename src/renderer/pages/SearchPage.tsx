import { useState, useEffect, useCallback, useRef } from 'react'
import type { SearchResult, SearchResultPage, FileType } from '@shared/types'
import SearchBar from '../components/SearchBar'
import SearchResultItem from '../components/SearchResultItem'
import FilterPanel from '../components/FilterPanel'
import styles from './SearchPage.module.css'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [fileTypes, setFileTypes] = useState<FileType[]>([])
  const [fuzzy, setFuzzy] = useState(false)
  const [prefix, setPrefix] = useState(true)
  const debounceRef = useRef<number | null>(null)

  const doSearch = useCallback(async () => {
    setLoading(true)
    try {
      const page: SearchResultPage = await window.electronAPI.search({
        query,
        fileTypes: fileTypes.length > 0 ? fileTypes : undefined,
        limit: 50,
        offset: 0,
        fuzzy,
        prefix,
      })
      setResults(page.results)
      setTotal(page.total)
    } finally {
      setLoading(false)
    }
  }, [query, fileTypes, fuzzy, prefix])

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = window.setTimeout(() => {
      doSearch()
    }, 200)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [query, fileTypes, fuzzy, prefix, doSearch])

  const handleResultClick = async (result: SearchResult) => {
    await window.electronAPI.addRecent(result.filePath, result.id)
    await window.electronAPI.openPath(result.filePath)
  }

  const handleToggleFileType = (type: FileType) => {
    setFileTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <SearchBar value={query} onChange={setQuery} placeholder="搜索本地文档..." />
        <FilterPanel
          fileTypes={fileTypes}
          onToggleType={handleToggleFileType}
          fuzzy={fuzzy}
          onToggleFuzzy={() => setFuzzy(v => !v)}
          prefix={prefix}
          onTogglePrefix={() => setPrefix(v => !v)}
        />
      </div>

      <div className={styles.resultsHeader}>
        <span>
          {loading ? '搜索中...' : `找到 ${total} 个结果`}
        </span>
      </div>

      <div className={styles.resultsList}>
        {loading && results.length === 0 ? (
          <div className={styles.empty}>搜索中...</div>
        ) : results.length === 0 ? (
          <div className={styles.empty}>
            {query ? '没有找到匹配的文档' : '输入关键词开始搜索'}
          </div>
        ) : (
          results.map((result) => (
            <SearchResultItem
              key={result.id}
              result={result}
              onClick={() => handleResultClick(result)}
            />
          ))
        )}
      </div>
    </div>
  )
}
