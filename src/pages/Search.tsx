import { useState, useEffect, useMemo } from 'react'
import { Search, TrendingUp } from 'lucide-react'
import { useContentStore } from '@/stores/contentStore'
import { mockContents } from '@/data/mockData'
import ContentCard from '@/components/common/ContentCard'
import type { ContentType } from '@/types'

const filterTabs: { key: ContentType | null; label: string }[] = [
  { key: null, label: '全部' },
  { key: 'article', label: '图文' },
  { key: 'video', label: '视频' },
  { key: 'audio', label: '音频' },
]

const popularTags = [
  '人工智能', '美食探店', '旅行摄影', '投资理财',
  '音乐创作', '编程技术', '独立音乐', '手机摄影',
  '深度学习', '云原生',
]

export default function SearchPage() {
  const { contents, searchQuery, filterType, loadContents, searchContents, filterByType, filterByTag } = useContentStore()
  const [input, setInput] = useState(searchQuery)

  useEffect(() => {
    if (contents.length === 0) {
      loadContents()
    }
  }, [contents.length, loadContents])

  const filtered = useMemo(() => {
    let result = contents.length > 0 ? contents : mockContents
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q)) ||
          c.authorName.toLowerCase().includes(q)
      )
    }
    if (filterType) {
      result = result.filter((c) => c.type === filterType)
    }
    return result.filter((c) => c.status === 'approved')
  }, [contents, searchQuery, filterType])

  const handleSearch = () => {
    searchContents(input)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleTagClick = (tag: string) => {
    setInput(tag)
    searchContents(tag)
  }

  return (
    <div className="min-h-screen bg-ivory px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-warm-400" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索内容、创作者或标签..."
            className="input-field py-3.5 pl-12 pr-24 text-body-lg"
          />
          <button
            onClick={handleSearch}
            className="btn-primary absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2"
          >
            搜索
          </button>
        </div>

        {!searchQuery && (
          <div className="mb-8">
            <div className="mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-gold-400" />
              <h3 className="font-semibold text-charcoal">热门标签</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagClick(tag)}
                  className="badge-tag bg-white text-warm-400 shadow-card transition-all hover:bg-brand-50 hover:text-brand-700"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mb-5 flex items-center gap-3">
          {filterTabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => filterByType(tab.key)}
              className={`rounded-brand px-4 py-1.5 text-body-sm font-medium transition-colors ${
                filterType === tab.key
                  ? 'bg-brand-700 text-gold-400'
                  : 'bg-white text-warm-400 shadow-card hover:text-brand-700'
              }`}
            >
              {tab.label}
            </button>
          ))}

          {searchQuery && (
            <span className="ml-auto text-body-sm text-warm-400">
              共 {filtered.length} 个结果
            </span>
          )}
        </div>

        {filtered.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((content) => (
              <ContentCard key={content.id} content={content} />
            ))}
          </div>
        ) : searchQuery ? (
          <div className="py-20 text-center">
            <Search className="mx-auto h-12 w-12 text-warm-300" />
            <p className="mt-4 text-body text-warm-400">未找到与"{searchQuery}"相关的内容</p>
            <p className="mt-2 text-body-sm text-warm-300">试试其他关键词或浏览热门标签</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {mockContents
              .filter((c) => c.status === 'approved')
              .slice(0, 6)
              .map((content) => (
                <ContentCard key={content.id} content={content} />
              ))}
          </div>
        )}
      </div>
    </div>
  )
}
