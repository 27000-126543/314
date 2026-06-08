import { useEffect } from 'react'
import {
  FileText,
  Users,
  CreditCard,
  Clock,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Minus,
  Download,
  BarChart3,
  Lightbulb,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import { useAdminStore } from '@/stores/adminStore'
import StatsCard from '@/components/common/StatsCard'
import type { ContentType } from '@/types'

const typeLabels: Record<string, string> = {
  article: '文章',
  video: '视频',
  audio: '音频',
}

const typeColors: Record<string, string> = {
  article: '#1A3C34',
  video: '#D4A853',
  audio: '#E85D4A',
}

const periodOptions = [
  { value: '7d' as const, label: '7天' },
  { value: '30d' as const, label: '30天' },
  { value: '90d' as const, label: '90天' },
  { value: '1y' as const, label: '1年' },
]

const typeFilterOptions: { value: ContentType | null; label: string }[] = [
  { value: null, label: '全部类型' },
  { value: 'article', label: '文章' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
]

const strategySuggestions = [
  '建议增加AI领域推荐权重，当前热度评分96.5且持续上升',
  '投资理财类内容转化率高，可适度提升付费内容曝光',
  '音乐创作类内容用户留存率较低，建议优化内容质量门槛',
  '数码评测类热度下降，建议减少推荐资源投入',
  '健康养生领域呈上升趋势，建议引入更多专业创作者',
]

export default function AdminDashboard() {
  const {
    dashboard,
    filterType,
    filterPeriod,
    loadDashboard,
    setFilterType,
    setFilterPeriod,
    exportReport,
  } = useAdminStore()

  useEffect(() => {
    loadDashboard()
  }, [filterType, filterPeriod, loadDashboard])

  if (!dashboard) return null

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="section-title">管理面板</h1>
        <button className="btn-gold flex items-center gap-2" onClick={exportReport}>
          <Download className="h-4 w-4" />
          导出月度报表
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatsCard
          title="总内容量"
          value={dashboard.totalContent}
          icon={<FileText className="h-5 w-5 text-brand-600" />}
        />
        <StatsCard
          title="日活用户"
          value={dashboard.dailyActiveUsers.toLocaleString()}
          icon={<Users className="h-5 w-5 text-brand-600" />}
        />
        <StatsCard
          title="付费转化率"
          value={`${dashboard.paymentConversionRate}%`}
          icon={<CreditCard className="h-5 w-5 text-gold-500" />}
        />
        <StatsCard
          title="审核时效"
          value={`${dashboard.avgReviewTime}h`}
          icon={<Clock className="h-5 w-5 text-brand-600" />}
        />
        <StatsCard
          title="收入概况"
          value={`¥${(dashboard.totalRevenue / 10000).toFixed(1)}万`}
          icon={<DollarSign className="h-5 w-5 text-gold-500" />}
        />
      </div>

      <div className="card-static flex flex-wrap items-center gap-4 p-4">
        <div className="flex items-center gap-2">
          <label className="text-body-sm font-medium text-warm-400">内容类型</label>
          <select
            className="input-field !w-auto !py-1.5"
            value={filterType ?? ''}
            onChange={(e) => setFilterType((e.target.value || null) as ContentType | null)}
          >
            {typeFilterOptions.map((opt) => (
              <option key={opt.label} value={opt.value ?? ''}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-body-sm font-medium text-warm-400">时间范围</label>
          <div className="flex gap-1 rounded-brand bg-warm-50 p-1">
            {periodOptions.map((opt) => (
              <button
                key={opt.value}
                className={`rounded-brand px-3 py-1 text-body-sm font-medium transition-all ${
                  filterPeriod === opt.value
                    ? 'bg-white text-brand-700 shadow-card'
                    : 'text-warm-400 hover:text-charcoal'
                }`}
                onClick={() => setFilterPeriod(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card-static p-6">
        <h3 className="font-display text-heading text-brand-700">收入趋势</h3>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dashboard.revenueTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DE" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#9A9080' }}
                tickFormatter={(v: string) => v.slice(5)}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#9A9080' }}
                tickFormatter={(v: number) => `¥${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number) => [`¥${value.toLocaleString()}`, '收入']}
                contentStyle={{
                  borderRadius: '8px',
                  border: 'none',
                  boxShadow: '0 4px 16px rgba(26,60,52,0.1)',
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#1A3C34"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#1A3C34' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-static p-6">
          <h3 className="font-display text-heading text-brand-700">内容类型分布</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dashboard.contentByType.map((c) => ({
                  ...c,
                  name: typeLabels[c.type] || c.type,
                }))}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DE" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#9A9080' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#2C2C2C' }}
                  width={50}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    name === 'revenue' ? `¥${value.toLocaleString()}` : value,
                    name === 'revenue' ? '收益' : '数量',
                  ]}
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 16px rgba(26,60,52,0.1)',
                  }}
                />
                <Bar dataKey="count" fill="#1A3C34" radius={[0, 4, 4, 0]} barSize={16} name="数量" />
                <Bar dataKey="revenue" fill="#D4A853" radius={[0, 4, 4, 0]} barSize={16} name="收益" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center justify-center gap-6 text-caption text-warm-400">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-brand-700" />
              数量
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-gold-400" />
              收益
            </span>
          </div>
        </div>

        <div className="card-static p-6">
          <h3 className="font-display text-heading text-brand-700">用户留存率</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboard.userRetention}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DE" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#9A9080' }}
                  tickFormatter={(v: string) => v.slice(5)}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#9A9080' }}
                  domain={[70, 90]}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, '留存率']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 16px rgba(26,60,52,0.1)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#2E8B6D"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#2E8B6D' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-static p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-heading text-brand-700">创作者活跃排行</h3>
          <span className="text-caption text-warm-400">按收益排序</span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-body-sm">
            <thead>
              <tr className="border-b border-warm-200 text-warm-400">
                <th className="pb-3 text-left font-medium">排名</th>
                <th className="pb-3 text-left font-medium">创作者</th>
                <th className="pb-3 text-center font-medium">内容数</th>
                <th className="pb-3 text-right font-medium">收益</th>
              </tr>
            </thead>
            <tbody>
              {[...dashboard.creatorActivity]
                .sort((a, b) => b.revenue - a.revenue)
                .map((creator, index) => (
                  <tr key={creator.creatorId} className="border-b border-warm-100 last:border-0">
                    <td className="py-3">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-caption font-bold ${
                          index < 3
                            ? 'bg-gold-400 text-brand-700'
                            : 'bg-warm-100 text-warm-400'
                        }`}
                      >
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-3 font-medium text-charcoal">{creator.creatorName}</td>
                    <td className="py-3 text-center text-charcoal">{creator.contentCount}篇</td>
                    <td className="py-3 text-right font-mono font-medium text-charcoal">
                      ¥{creator.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card-static p-6">
        <h3 className="font-display text-heading text-brand-700">审核效率趋势</h3>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dashboard.reviewEfficiency}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DE" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#9A9080' }}
                tickFormatter={(v: string) => v.slice(5)}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#9A9080' }}
                tickFormatter={(v: number) => `${v}h`}
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  name === 'avgTime' ? `${value}h` : value,
                  name === 'avgTime' ? '平均审核时间' : '审核数量',
                ]}
                contentStyle={{
                  borderRadius: '8px',
                  border: 'none',
                  boxShadow: '0 4px 16px rgba(26,60,52,0.1)',
                }}
              />
              <Line
                type="monotone"
                dataKey="avgTime"
                stroke="#D4A853"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#D4A853' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-static p-6">
          <h3 className="font-display text-heading text-brand-700">热门预测</h3>
          <div className="mt-4 space-y-3">
            {dashboard.hotPredictions.map((pred) => {
              const TrendIcon =
                pred.trend === 'up' ? TrendingUp : pred.trend === 'down' ? TrendingDown : Minus
              const trendColor =
                pred.trend === 'up'
                  ? 'text-emerald-600'
                  : pred.trend === 'down'
                  ? 'text-coral'
                  : 'text-warm-400'
              return (
                <div key={pred.category} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-body-sm font-medium text-charcoal">
                    {pred.category}
                  </span>
                  <div className="flex-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-warm-100">
                      <div
                        className="h-full rounded-full bg-gold-400 transition-all duration-500"
                        style={{ width: `${pred.score}%` }}
                      />
                    </div>
                  </div>
                  <span className="font-mono text-body-sm font-medium text-charcoal">
                    {pred.score}
                  </span>
                  <TrendIcon className={`h-4 w-4 shrink-0 ${trendColor}`} />
                </div>
              )
            })}
          </div>
        </div>

        <div className="card-static p-6">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-gold-400" />
            <h3 className="font-display text-heading text-brand-700">策略建议</h3>
          </div>
          <div className="mt-4 space-y-3">
            {strategySuggestions.map((suggestion, index) => (
              <div
                key={index}
                className="flex items-start gap-3 rounded-brand bg-warm-50 p-3"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-700 text-caption font-bold text-gold-400">
                  {index + 1}
                </div>
                <p className="text-body-sm text-charcoal leading-relaxed">{suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
