import { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Trophy, Sparkles } from 'lucide-react'
import { useContentStore } from '@/stores/contentStore'
import { useAuthStore } from '@/stores/authStore'
import ContentCard from '@/components/common/ContentCard'
import type { ContentType } from '@/types'

const typeFilters: { label: string; value: ContentType | null }[] = [
  { label: '全部', value: null },
  { label: '图文', value: 'article' },
  { label: '视频', value: 'video' },
  { label: '音频', value: 'audio' },
]

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
}

export default function Home() {
  const navigate = useNavigate()
  const { contents, searchQuery, filterType, filterTag, loadContents, filterByType } = useContentStore()
  const { currentUser } = useAuthStore()

  useEffect(() => {
    loadContents()
  }, [loadContents])

  const filtered = useMemo(() => {
    return contents.filter((c) => {
      if (c.status !== 'approved') return false
      if (filterType && c.type !== filterType) return false
      if (filterTag && !c.tags.includes(filterTag)) return false
      if (searchQuery) {
        const q = searchQuery.toLowerCase()
        return (
          c.title.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [contents, filterType, filterTag, searchQuery])

  const hotRanking = useMemo(() => {
    return [...contents]
      .filter((c) => c.status === 'approved')
      .sort((a, b) => b.views - a.views)
      .slice(0, 5)
  }, [contents])

  return (
    <div className="min-h-screen bg-ivory">
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 px-6 pb-16 pt-20 text-center">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-gold-400 blur-3xl" />
          <div className="absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-gold-300 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl">
          <motion.h1
            className="font-display text-display-lg text-ivory"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            发现优质原创内容
          </motion.h1>
          <motion.p
            className="mt-4 text-body-lg text-brand-200"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            汇聚创作者智慧，探索无限可能
          </motion.p>
          <motion.div
            className="mx-auto mt-8 max-w-xl"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <button
              onClick={() => navigate('/search')}
              className="flex w-full items-center gap-3 rounded-brand bg-white/10 px-5 py-3.5 text-warm-300 backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              <Search className="h-5 w-5 text-gold-400" />
              <span className="text-body text-warm-300">搜索你感兴趣的内容...</span>
            </button>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <div className="flex gap-8">
          <div className="min-w-0 flex-1">
            <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
              {typeFilters.map((f) => (
                <button
                  key={f.label}
                  onClick={() => filterByType(f.value)}
                  className={`shrink-0 rounded-full px-5 py-2 text-body-sm font-medium transition-all ${
                    filterType === f.value
                      ? 'bg-brand-700 text-gold-400 shadow-card'
                      : 'bg-white text-warm-400 hover:bg-warm-50 hover:text-charcoal'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              {filterTag && (
                <span className="badge-gold ml-2">
                  {filterTag}
                  <button
                    onClick={() => useContentStore.getState().filterByTag(null)}
                    className="ml-1.5 text-gold-600 hover:text-gold-700"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-warm-400">
                <Search className="mb-4 h-12 w-12 text-warm-200" />
                <p className="text-body-lg">暂无匹配内容</p>
                <p className="mt-1 text-body-sm">试试其他筛选条件吧</p>
              </div>
            ) : (
              <motion.div
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
                variants={stagger}
                initial="hidden"
                animate="show"
              >
                {filtered.map((content) => (
                  <motion.div key={content.id} variants={fadeUp}>
                    <ContentCard content={content} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>

          <aside className="hidden w-72 shrink-0 lg:block">
            <div className="card-static mb-6 p-5">
              <div className="mb-4 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-gold-400" />
                <h3 className="font-display text-heading text-brand-700">热门排行</h3>
              </div>
              <ul className="space-y-3">
                {hotRanking.map((item, idx) => (
                  <li key={item.id}>
                    <Link
                      to={`/content/${item.id}`}
                      className="flex items-start gap-3 rounded-brand p-2 transition-colors hover:bg-warm-50"
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-caption font-bold ${
                          idx < 3
                            ? 'bg-gold-400 text-brand-800'
                            : 'bg-warm-100 text-warm-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-body-sm font-medium text-charcoal">{item.title}</p>
                        <p className="mt-0.5 text-caption text-warm-400">{item.views.toLocaleString()} 浏览</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {currentUser && !currentUser.isCreator && (
              <div className="relative overflow-hidden rounded-brand bg-gradient-to-br from-brand-700 to-brand-800 p-5 text-ivory">
                <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gold-400/20 blur-2xl" />
                <Sparkles className="mb-3 h-6 w-6 text-gold-400" />
                <h3 className="font-display text-heading text-gold-400">成为创作者</h3>
                <p className="mt-2 text-body-sm text-brand-200">
                  分享你的知识，让优质内容创造价值
                </p>
                <button
                  onClick={() => useAuthStore.getState().becomeCreator()}
                  className="btn-gold mt-4 w-full text-center"
                >
                  立即申请
                </button>
              </div>
            )}
          </aside>
        </div>

        {currentUser && !currentUser.isCreator && (
          <div className="mt-8 lg:hidden">
            <div className="relative overflow-hidden rounded-brand bg-gradient-to-r from-brand-700 to-brand-800 p-6 text-ivory">
              <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-gold-400/20 blur-2xl" />
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Sparkles className="mb-2 h-5 w-5 text-gold-400" />
                  <h3 className="font-display text-heading text-gold-400">成为创作者</h3>
                  <p className="mt-1 text-body-sm text-brand-200">
                    分享你的知识，让优质内容创造价值
                  </p>
                </div>
                <button
                  onClick={() => useAuthStore.getState().becomeCreator()}
                  className="btn-gold shrink-0"
                >
                  立即申请
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
