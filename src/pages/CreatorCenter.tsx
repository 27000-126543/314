import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PenSquare, BookOpen, BarChart3, Shield, Eye, Heart, Coins, FileText, Clock } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useContentStore } from '@/stores/contentStore'
import { mockReviewItems } from '@/data/mockData'
import StatsCard from '@/components/common/StatsCard'

const statusLabels: Record<string, string> = {
  pending: '审核中',
  approved: '已发布',
  rejected: '已驳回',
  appealing: '申诉中',
}

const statusClass: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-600',
  approved: 'bg-emerald-50 text-emerald-600',
  rejected: 'bg-red-50 text-coral',
  appealing: 'bg-purple-50 text-purple-600',
}

const quickActions = [
  { label: '发布内容', icon: PenSquare, to: '/creator/upload', color: 'bg-brand-700 text-gold-400' },
  { label: '管理专栏', icon: BookOpen, to: '/creator/columns', color: 'bg-gold-400 text-brand-700' },
  { label: '数据面板', icon: BarChart3, to: '/creator/analytics', color: 'bg-brand-600 text-white' },
  { label: '版权存证', icon: Shield, to: '/creator/copyright', color: 'bg-brand-800 text-gold-300' },
]

export default function CreatorCenter() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const { contents, loadContents } = useContentStore()

  useEffect(() => {
    loadContents()
  }, [loadContents])

  const myContents = contents.filter((c) => c.authorId === currentUser?.id)
  const recentContents = myContents.slice(0, 5)
  const totalViews = myContents.reduce((s, c) => s + c.views, 0)
  const totalLikes = myContents.reduce((s, c) => s + c.likes, 0)
  const totalRevenue = myContents.reduce((s, c) => s + c.revenue, 0)

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      <motion.div
        className="relative overflow-hidden rounded-brand bg-gradient-to-r from-brand-700 via-brand-800 to-brand-900 p-8 text-white"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-gold-400/10" />
        <div className="absolute -bottom-8 right-24 h-32 w-32 rounded-full bg-gold-400/5" />
        <div className="relative z-10">
          <p className="text-body-sm text-gold-300">欢迎回来</p>
          <h1 className="mt-1 font-display text-display text-white">{currentUser?.username}</h1>
          <div className="mt-3 flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/20 px-3 py-1 text-body-sm font-semibold text-gold-400">
              <Coins className="h-4 w-4" />
              Lv.{currentUser?.creatorLevel} 创作者
            </span>
            <span className="text-body-sm text-brand-200">{myContents.length} 篇内容</span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {quickActions.map((action, i) => (
          <motion.div
            key={action.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
          >
            <Link
              to={action.to}
              className="card-static flex flex-col items-center gap-3 p-6 text-center transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-full ${action.color}`}>
                <action.icon className="h-6 w-6" />
              </div>
              <span className="text-body font-medium text-charcoal">{action.label}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatsCard title="总阅读量" value={totalViews.toLocaleString()} icon={<Eye className="h-5 w-5 text-brand-600" />} />
        <StatsCard title="总点赞数" value={totalLikes.toLocaleString()} icon={<Heart className="h-5 w-5 text-coral" />} />
        <StatsCard title="总收益" value={`¥${totalRevenue.toLocaleString()}`} icon={<Coins className="h-5 w-5 text-gold-500" />} />
        <StatsCard title="内容总数" value={myContents.length} icon={<FileText className="h-5 w-5 text-brand-600" />} />
      </div>

      <div className="card-static p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-heading text-brand-700">最近内容</h2>
          <Link to="/creator/analytics" className="text-body-sm font-medium text-brand-600 hover:text-brand-700">
            查看全部
          </Link>
        </div>
        {recentContents.length === 0 ? (
          <div className="py-12 text-center text-warm-400">暂无内容</div>
        ) : (
          <div className="divide-y divide-warm-100">
            {recentContents.map((content) => (
              <div key={content.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <img
                  src={content.coverImage}
                  alt={content.title}
                  className="h-14 w-20 shrink-0 rounded-brand object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-body font-medium text-charcoal">{content.title}</h3>
                  <div className="mt-1 flex items-center gap-3 text-caption text-warm-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(content.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {content.views}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {content.likes}
                    </span>
                  </div>
                  {content.status === 'rejected' && (() => {
                    const note = mockReviewItems.find(r => r.contentId === content.id)?.reviewNote
                    return note ? (
                      <p className="mt-1.5 rounded bg-red-50 px-2 py-1 text-caption text-red-500">
                        {note}
                      </p>
                    ) : null
                  })()}
                </div>
                <span className={`badge-tag shrink-0 ${statusClass[content.status]}`}>
                  {statusLabels[content.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
