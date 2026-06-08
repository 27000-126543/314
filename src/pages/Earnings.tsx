import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Wallet, TrendingUp, Lock, ArrowRight, Filter, Receipt } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useEarningsStore } from '@/stores/earningsStore'
import { useTransactionStore } from '@/stores/transactionStore'
import { useAuthStore } from '@/stores/authStore'
import { mockUsers } from '@/data/mockData'
import StatsCard from '@/components/common/StatsCard'
import Modal from '@/components/common/Modal'
import type { TransactionType } from '@/types'

const typeLabels: Record<string, string> = {
  article: '文章',
  video: '视频',
  audio: '音频',
}

const typeBadgeClass: Record<string, string> = {
  article: 'badge-brand',
  video: 'badge-gold',
  audio: 'badge-coral',
}

const txTypeLabels: Record<TransactionType, string> = {
  purchase: '单篇购买',
  subscription: '专栏订阅',
  reward: '打赏',
  withdraw_freeze: '提现冻结',
  withdraw_complete: '提现到账',
}

const txTypeBadge: Record<TransactionType, string> = {
  purchase: 'badge-brand',
  subscription: 'badge-gold',
  reward: 'badge-coral',
  withdraw_freeze: 'bg-blue-100 text-blue-700',
  withdraw_complete: 'bg-green-100 text-green-700',
}

const txStatusLabels: Record<string, string> = {
  completed: '已完成',
  frozen: '冻结中',
  settled: '已结算',
}

const filterOptions: { value: TransactionType | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'purchase', label: '单篇购买' },
  { value: 'subscription', label: '专栏订阅' },
  { value: 'reward', label: '打赏' },
  { value: 'withdraw_freeze', label: '提现冻结' },
  { value: 'withdraw_complete', label: '提现到账' },
]

export default function Earnings() {
  const { overview, loadEarnings, requestWithdrawal } = useEarningsStore()
  const { getTransactionsByCreator } = useTransactionStore()
  const { currentUser } = useAuthStore()
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawError, setWithdrawError] = useState('')
  const [txFilter, setTxFilter] = useState<TransactionType | 'all'>('all')

  useEffect(() => {
    loadEarnings(currentUser?.id)
  }, [loadEarnings, currentUser?.id])

  const transactions = useMemo(() => {
    if (!currentUser) return []
    const all = getTransactionsByCreator(currentUser.id)
    const sorted = [...all].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    if (txFilter === 'all') return sorted
    return sorted.filter((t) => t.type === txFilter)
  }, [currentUser, getTransactionsByCreator, txFilter])

  const progressPercent = Math.min((overview.withdrawable / 100) * 100, 100)
  const circumference = 2 * Math.PI * 54
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount)
    if (isNaN(amount) || amount < 100) {
      setWithdrawError('最低提现金额为100元')
      return
    }
    if (amount > overview.withdrawable) {
      setWithdrawError('超出可提现余额')
      return
    }
    const success = requestWithdrawal(amount, currentUser?.id)
    if (success) {
      setShowWithdrawModal(false)
      setWithdrawAmount('')
      setWithdrawError('')
    } else {
      setWithdrawError('提现申请失败')
    }
  }

  const getUserName = (userId: string) => {
    const user = mockUsers.find((u) => u.id === userId)
    return user?.username || '用户'
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div className="card-static flex flex-col items-center gap-4 p-8 text-center">
        <p className="text-body font-medium text-warm-400">可提现余额</p>
        <p className="font-mono text-display-lg font-bold text-gold-400">
          ¥{overview.withdrawable.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
        </p>
        <button
          className={overview.withdrawable >= 100 ? 'btn-gold' : 'btn-primary cursor-not-allowed opacity-50'}
          onClick={() => overview.withdrawable >= 100 && setShowWithdrawModal(true)}
          disabled={overview.withdrawable < 100}
        >
          申请提现
        </button>
        {overview.withdrawable < 100 && (
          <p className="text-caption text-warm-400">满100元方可提现</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          title="总收益"
          value={`¥${overview.totalEarnings.toLocaleString()}`}
          icon={<TrendingUp className="h-5 w-5 text-brand-600" />}
        />
        <StatsCard
          title="可提现"
          value={`¥${overview.withdrawable.toLocaleString()}`}
          icon={<Wallet className="h-5 w-5 text-gold-500" />}
        />
        <StatsCard
          title="冻结金额"
          value={`¥${overview.frozen.toLocaleString()}`}
          icon={<Lock className="h-5 w-5 text-coral" />}
        />
      </div>

      <div className="card-static flex flex-col items-center gap-4 p-6 sm:flex-row sm:items-start sm:gap-8">
        <div className="flex flex-col items-center gap-2">
          <svg width="128" height="128" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r="54"
              fill="none"
              stroke="#E8E4DE"
              strokeWidth="8"
            />
            <circle
              cx="64"
              cy="64"
              r="54"
              fill="none"
              stroke="#D4A853"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 64 64)"
              className="transition-all duration-700"
            />
            <text
              x="64"
              y="60"
              textAnchor="middle"
              className="font-mono fill-charcoal"
              fontSize="20"
              fontWeight="bold"
            >
              {Math.round(progressPercent)}%
            </text>
            <text
              x="64"
              y="78"
              textAnchor="middle"
              className="fill-warm-400"
              fontSize="11"
            >
              提现进度
            </text>
          </svg>
          <p className="text-caption text-warm-400">距100元最低提现额度</p>
        </div>
        <div className="flex-1">
          <h3 className="font-display text-heading text-brand-700">月度收益趋势</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overview.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DE" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#9A9080' }}
                  tickFormatter={(v: string) => v.slice(5)}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#9A9080' }}
                  tickFormatter={(v: number) => `¥${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value: number) => [`¥${value.toLocaleString()}`, '收益']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 16px rgba(26,60,52,0.1)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="earnings"
                  stroke="#D4A853"
                  strokeWidth={2}
                  dot={{ fill: '#D4A853', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-static p-6">
        <h3 className="font-display text-heading text-brand-700">内容收益明细</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-body-sm">
            <thead>
              <tr className="border-b border-warm-200 text-warm-400">
                <th className="pb-3 text-left font-medium">内容类型</th>
                <th className="pb-3 text-left font-medium">数量</th>
                <th className="pb-3 text-right font-medium">收益</th>
              </tr>
            </thead>
            <tbody>
              {overview.contentBreakdown.map((item) => (
                <tr key={item.type} className="border-b border-warm-100 last:border-0">
                  <td className="py-3">
                    <span className={`badge-tag ${typeBadgeClass[item.type] || 'badge-brand'}`}>
                      {typeLabels[item.type] || item.type}
                    </span>
                  </td>
                  <td className="py-3 text-charcoal">{item.count}篇</td>
                  <td className="py-3 text-right font-mono font-medium text-charcoal">
                    ¥{item.revenue.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card-static p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-brand-600" />
            <h3 className="font-display text-heading text-brand-700">收入流水</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <Filter className="h-4 w-4 text-warm-400" />
            <select
              value={txFilter}
              onChange={(e) => setTxFilter(e.target.value as TransactionType | 'all')}
              className="rounded-lg border border-warm-200 bg-white px-2.5 py-1.5 text-body-sm text-charcoal focus:border-brand-500 focus:outline-none"
            >
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {transactions.length > 0 ? (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center gap-4 rounded-brand border border-warm-100 p-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`badge-tag ${txTypeBadge[tx.type] || 'badge-brand'}`}>
                      {txTypeLabels[tx.type]}
                    </span>
                    {tx.contentType && (
                      <span className={`badge-tag ${typeBadgeClass[tx.contentType] || ''}`}>
                        {typeLabels[tx.contentType] || tx.contentType}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-body font-medium text-charcoal">
                    {tx.sourceTitle}
                  </p>
                  <p className="mt-0.5 text-caption text-warm-400">
                    付款用户：{getUserName(tx.userId)} · {new Date(tx.createdAt).toLocaleString('zh-CN')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-body-sm font-semibold text-charcoal">
                    ¥{tx.amount}
                  </p>
                  <p className="text-caption text-brand-600">
                    分成 ¥{tx.creatorShare}
                  </p>
                  <p className={`mt-0.5 text-caption ${
                    tx.status === 'completed' ? 'text-green-600' :
                    tx.status === 'frozen' ? 'text-blue-600' : 'text-warm-400'
                  }`}>
                    {txStatusLabels[tx.status] || tx.status}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-warm-400">
              <Receipt className="mx-auto h-10 w-10 text-warm-300" />
              <p className="mt-3 text-body-sm">暂无收入流水</p>
            </div>
          )}
        </div>
      </div>

      <Link
        to="/earnings/withdraw"
        className="flex items-center justify-center gap-2 text-body font-medium text-brand-600 transition-colors hover:text-brand-700"
      >
        查看提现记录
        <ArrowRight className="h-4 w-4" />
      </Link>

      <Modal
        isOpen={showWithdrawModal}
        onClose={() => {
          setShowWithdrawModal(false)
          setWithdrawAmount('')
          setWithdrawError('')
        }}
        title="申请提现"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <p className="text-body-sm text-warm-400">可提现余额</p>
            <p className="font-mono text-heading font-bold text-gold-400">
              ¥{overview.withdrawable.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <label className="text-body-sm font-medium text-charcoal">提现金额</label>
            <input
              type="number"
              className="input-field mt-1"
              placeholder="最低100元"
              value={withdrawAmount}
              onChange={(e) => {
                setWithdrawAmount(e.target.value)
                setWithdrawError('')
              }}
              min={100}
              max={overview.withdrawable}
            />
            {withdrawError && (
              <p className="mt-1 text-caption text-coral">{withdrawError}</p>
            )}
            <p className="mt-1 text-caption text-warm-400">最低提现金额为100元</p>
          </div>
          <button className="btn-gold w-full" onClick={handleWithdraw}>
            确认提现
          </button>
        </div>
      </Modal>
    </div>
  )
}
