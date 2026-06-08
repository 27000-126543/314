import { useState, useEffect } from 'react'
import { Wallet, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { useEarningsStore } from '@/stores/earningsStore'
import { useAuthStore } from '@/stores/authStore'
import type { WithdrawalStatus } from '@/types'

const statusLabels: Record<WithdrawalStatus, string> = {
  pending: '审核中',
  approved: '已批准',
  completed: '已完成',
  rejected: '已驳回',
}

const statusColors: Record<WithdrawalStatus, string> = {
  pending: 'bg-yellow-50 text-yellow-700',
  approved: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
}

const statusIcons: Record<WithdrawalStatus, typeof Clock> = {
  pending: Clock,
  approved: AlertCircle,
  completed: CheckCircle,
  rejected: XCircle,
}

export default function EarningsWithdraw() {
  const { overview, withdrawals, loadEarnings, loadWithdrawals, requestWithdrawal } =
    useEarningsStore()
  const { currentUser } = useAuthStore()
  const [showModal, setShowModal] = useState(false)
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    loadEarnings(currentUser?.id)
    loadWithdrawals()
  }, [loadEarnings, loadWithdrawals, currentUser?.id])

  const handleWithdraw = () => {
    const val = parseFloat(amount)
    if (isNaN(val) || val < 100) {
      setError('最低提现金额为100元')
      return
    }
    if (val > overview.withdrawable) {
      setError('超出可提现余额')
      return
    }
    const success = requestWithdrawal(val, currentUser?.id)
    if (success) {
      setShowModal(false)
      setAmount('')
      setError('')
    } else {
      setError('提现申请失败')
    }
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="card-static flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-50">
            <Wallet className="h-5 w-5 text-gold-500" />
          </div>
          <div>
            <p className="text-caption text-warm-400">可提现余额</p>
            <p className="font-mono text-heading font-bold text-gold-400">
              ¥{overview.withdrawable.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-caption text-warm-400">冻结中</p>
            <p className="font-mono text-body-sm font-medium text-charcoal">
              ¥{overview.frozen.toLocaleString()}
            </p>
          </div>
          <button
            className={overview.withdrawable >= 100 ? 'btn-gold' : 'btn-primary cursor-not-allowed opacity-50'}
            onClick={() => overview.withdrawable >= 100 && setShowModal(true)}
            disabled={overview.withdrawable < 100}
          >
            申请提现
          </button>
        </div>
      </div>

      <div>
        <h2 className="section-title">提现记录</h2>
        {withdrawals.length === 0 ? (
          <div className="mt-4 text-center text-body-sm text-warm-400">暂无提现记录</div>
        ) : (
          <div className="mt-4 space-y-0">
            {withdrawals.map((record, index) => {
              const StatusIcon = statusIcons[record.status]
              return (
                <div key={record.id} className="relative flex gap-4 pb-6 last:pb-0">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${statusColors[record.status]}`}
                    >
                      <StatusIcon className="h-4 w-4" />
                    </div>
                    {index < withdrawals.length - 1 && (
                      <div className="mt-1 h-full w-px bg-warm-200" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="card-static p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-heading font-bold text-charcoal">
                          ¥{record.amount.toLocaleString()}
                        </p>
                        <span
                          className={`badge-tag ${statusColors[record.status]}`}
                        >
                          {statusLabels[record.status]}
                        </span>
                      </div>
                      <div className="mt-2 space-y-1 text-caption text-warm-400">
                        <p>申请时间：{formatDate(record.createdAt)}</p>
                        {record.completedAt && (
                          <p>完成时间：{formatDate(record.completedAt)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-brand bg-white p-6 shadow-elevated">
            <h3 className="font-display text-heading text-brand-700">申请提现</h3>
            <div className="mt-4 space-y-4">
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
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value)
                    setError('')
                  }}
                  min={100}
                  max={overview.withdrawable}
                />
                {error && <p className="mt-1 text-caption text-coral">{error}</p>}
                <p className="mt-1 text-caption text-warm-400">最低提现金额为100元</p>
              </div>
              <div className="flex gap-3">
                <button
                  className="btn-secondary flex-1"
                  onClick={() => {
                    setShowModal(false)
                    setAmount('')
                    setError('')
                  }}
                >
                  取消
                </button>
                <button className="btn-gold flex-1" onClick={handleWithdraw}>
                  确认提现
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
