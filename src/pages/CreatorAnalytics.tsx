import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Eye, Heart, MessageCircle, Coins } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import { useAuthStore } from '@/stores/authStore'
import { useContentStore } from '@/stores/contentStore'
import StatsCard from '@/components/common/StatsCard'

const viewsTrendData = Array.from({ length: 30 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() - (29 - i))
  return {
    date: `${d.getMonth() + 1}/${d.getDate()}`,
    views: Math.floor(Math.random() * 5000 + 1000),
  }
})

export default function CreatorAnalytics() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const { contents, loadContents } = useContentStore()

  useEffect(() => {
    loadContents()
  }, [loadContents])

  const myContents = useMemo(
    () => contents.filter((c) => c.authorId === currentUser?.id && c.status === 'approved'),
    [contents, currentUser?.id],
  )

  const totalViews = myContents.reduce((s, c) => s + c.views, 0)
  const totalLikes = myContents.reduce((s, c) => s + c.likes, 0)
  const totalComments = myContents.reduce((s, c) => s + c.comments, 0)
  const totalRevenue = myContents.reduce((s, c) => s + c.revenue, 0)

  const revenueByContent = myContents
    .filter((c) => c.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8)
    .map((c) => ({
      name: c.title.length > 8 ? c.title.slice(0, 8) + '…' : c.title,
      revenue: c.revenue,
    }))

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="font-display text-display-sm text-brand-700">数据面板</h1>
        <p className="mt-1 text-body-sm text-warm-400">查看你的内容数据分析</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatsCard title="阅读量" value={totalViews.toLocaleString()} icon={<Eye className="h-5 w-5 text-brand-600" />} />
        <StatsCard title="点赞数" value={totalLikes.toLocaleString()} icon={<Heart className="h-5 w-5 text-coral" />} />
        <StatsCard title="评论数" value={totalComments.toLocaleString()} icon={<MessageCircle className="h-5 w-5 text-brand-500" />} />
        <StatsCard title="收益" value={`¥${totalRevenue.toLocaleString()}`} icon={<Coins className="h-5 w-5 text-gold-500" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          className="card-static p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <h2 className="mb-4 font-display text-heading text-brand-700">30天阅读趋势</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={viewsTrendData}>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9A9080' }} tickLine={false} axisLine={{ stroke: '#E8E4DE' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9A9080' }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: 'none',
                  boxShadow: '0 4px 16px rgba(26,60,52,0.1)',
                  fontSize: '13px',
                }}
              />
              <Line type="monotone" dataKey="views" stroke="#2E8B6D" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#1A3C34' }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          className="card-static p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
        >
          <h2 className="mb-4 font-display text-heading text-brand-700">内容收益对比</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={revenueByContent}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9A9080' }} tickLine={false} axisLine={{ stroke: '#E8E4DE' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9A9080' }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: 'none',
                  boxShadow: '0 4px 16px rgba(26,60,52,0.1)',
                  fontSize: '13px',
                }}
                formatter={(value: number) => [`¥${value.toLocaleString()}`, '收益']}
              />
              <Bar dataKey="revenue" fill="#D4A853" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <motion.div
        className="card-static p-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <h2 className="mb-4 font-display text-heading text-brand-700">内容表现</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-warm-100">
                <th className="pb-3 text-body-sm font-medium text-warm-400">标题</th>
                <th className="pb-3 text-body-sm font-medium text-warm-400">阅读量</th>
                <th className="pb-3 text-body-sm font-medium text-warm-400">点赞</th>
                <th className="pb-3 text-body-sm font-medium text-warm-400">评论</th>
                <th className="pb-3 text-body-sm font-medium text-warm-400">收益</th>
              </tr>
            </thead>
            <tbody>
              {myContents.map((c) => (
                <tr key={c.id} className="border-b border-warm-50 last:border-0">
                  <td className="py-3 text-body-sm font-medium text-charcoal">{c.title}</td>
                  <td className="py-3 text-body-sm text-warm-400">{c.views.toLocaleString()}</td>
                  <td className="py-3 text-body-sm text-warm-400">{c.likes.toLocaleString()}</td>
                  <td className="py-3 text-body-sm text-warm-400">{c.comments.toLocaleString()}</td>
                  <td className="py-3 text-body-sm font-medium text-gold-600">¥{c.revenue.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
