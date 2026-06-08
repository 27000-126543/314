import { useState, useEffect } from 'react'
import {
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Video,
  Headphones,
  AlertTriangle,
} from 'lucide-react'
import { useReviewStore } from '@/stores/reviewStore'
import Modal from '@/components/common/Modal'
import type { ReviewStatus, ContentStatus, ContentType } from '@/types'

type FilterTab = 'pending' | 'approved' | 'rejected' | 'appealing'

const tabLabels: Record<FilterTab, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回',
  appealing: '申诉中',
}

const typeLabels: Record<ContentType, string> = {
  article: '文章',
  video: '视频',
  audio: '音频',
}

const typeBadgeClass: Record<ContentType, string> = {
  article: 'badge-brand',
  video: 'badge-gold',
  audio: 'badge-coral',
}

const typeIcons: Record<ContentType, typeof FileText> = {
  article: FileText,
  video: Video,
  audio: Headphones,
}

const violationOptions = [
  { value: 'copyright', label: '版权问题' },
  { value: 'violation', label: '违规内容' },
  { value: 'quality', label: '低质内容' },
  { value: 'other', label: '其他' },
]

export default function ReviewCenter() {
  const {
    reviewItems,
    appeals,
    loadReviewItems,
    loadAppeals,
    approveContent,
    rejectContent,
    resolveAppeal,
  } = useReviewStore()

  const [activeTab, setActiveTab] = useState<FilterTab>('pending')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [violationType, setViolationType] = useState('copyright')
  const [reviewNote, setReviewNote] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    loadReviewItems()
    loadAppeals()
  }, [loadReviewItems, loadAppeals])

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const filteredItems = reviewItems.filter((item) => {
    if (activeTab === 'appealing') return (item.status as string) === 'appealing'
    return item.status === activeTab
  })

  const handleApprove = (id: string) => {
    approveContent(id)
    setToast('已通过审核')
  }

  const handleRejectClick = (id: string) => {
    setRejectingId(id)
    setViolationType('copyright')
    setReviewNote('')
    setShowRejectModal(true)
  }

  const handleRejectConfirm = () => {
    if (!rejectingId || !reviewNote.trim()) return
    const reason = `${violationOptions.find((o) => o.value === violationType)?.label || violationType}：${reviewNote}`
    rejectContent(rejectingId, reason)
    setShowRejectModal(false)
    setRejectingId(null)
    setToast('已驳回内容')
  }

  const handleAppealApprove = (id: string) => {
    resolveAppeal(id, true, '申诉理由成立，内容已恢复')
    setToast('申诉已通过')
  }

  const handleAppealReject = (id: string) => {
    resolveAppeal(id, false, '申诉理由不成立，维持原判')
    setToast('申诉已驳回')
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  }

  const tabs: FilterTab[] = ['pending', 'approved', 'rejected', 'appealing']
  const tabCounts: Record<FilterTab, number> = {
    pending: reviewItems.filter((r) => r.status === 'pending').length,
    approved: reviewItems.filter((r) => r.status === 'approved').length,
    rejected: reviewItems.filter((r) => r.status === 'rejected').length,
    appealing: reviewItems.filter((r) => (r.status as string) === 'appealing').length,
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      {toast && (
        <div className="fixed left-1/2 top-6 z-50 -translate-x-1/2 rounded-brand bg-brand-700 px-6 py-3 text-body font-medium text-gold-400 shadow-elevated animate-slide-up">
          {toast}
        </div>
      )}

      <h1 className="section-title">审核中心</h1>

      <div className="flex gap-1 rounded-brand bg-warm-50 p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`flex-1 rounded-brand px-4 py-2 text-body-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-white text-brand-700 shadow-card'
                : 'text-warm-400 hover:text-charcoal'
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tabLabels[tab]}
            {tabCounts[tab] > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-100 px-1.5 text-caption text-brand-700">
                {tabCounts[tab]}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredItems.map((item) => {
          const isExpanded = expandedId === item.id
          const TypeIcon = typeIcons[item.content.type]
          return (
            <div key={item.id} className="card-static overflow-hidden">
              <button
                className="flex w-full items-center justify-between p-4 text-left"
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warm-50">
                    <TypeIcon className="h-4 w-4 text-warm-400" />
                  </div>
                  <div>
                    <p className="text-body font-medium text-charcoal line-clamp-1">
                      {item.content.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-caption text-warm-400">
                      <span className={`badge-tag ${typeBadgeClass[item.content.type]}`}>
                        {typeLabels[item.content.type]}
                      </span>
                      <span>{item.content.authorName}</span>
                      <span>{formatDate(item.content.createdAt)}</span>
                    </div>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 text-warm-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-warm-400" />
                )}
              </button>

              {isExpanded && (
                <div className="border-t border-warm-100 px-4 pb-4 pt-3">
                  <p className="text-body-sm text-charcoal leading-relaxed">
                    {item.content.body}
                  </p>

                  {item.reviewNote && (
                    <div className="mt-3 rounded-brand bg-warm-50 p-3">
                      <p className="text-caption font-medium text-warm-400">审核备注</p>
                      <p className="mt-1 text-body-sm text-charcoal">{item.reviewNote}</p>
                    </div>
                  )}

                  {item.status === 'pending' && (
                    <div className="mt-4 flex gap-3">
                      <button
                        className="btn-primary flex items-center gap-2"
                        onClick={() => handleApprove(item.id)}
                      >
                        <CheckCircle className="h-4 w-4" />
                        通过
                      </button>
                      <button
                        className="btn-secondary flex items-center gap-2 !border-coral !text-coral hover:!bg-red-50"
                        onClick={() => handleRejectClick(item.id)}
                      >
                        <XCircle className="h-4 w-4" />
                        驳回
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {filteredItems.length === 0 && (
          <div className="py-12 text-center text-body-sm text-warm-400">
            暂无{tabLabels[activeTab]}内容
          </div>
        )}
      </div>

      {appeals.length > 0 && (
        <div className="space-y-4">
          <h2 className="section-title">申诉处理</h2>
          {appeals.map((appeal) => {
            const content = reviewItems.find((r) => r.contentId === appeal.contentId)?.content
            return (
              <div key={appeal.id} className="card-static p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-50">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-body font-medium text-charcoal">
                      {content?.title || '未知内容'}
                    </p>
                    <p className="mt-1 text-body-sm text-warm-400">{appeal.reason}</p>
                    <div className="mt-3 flex gap-3">
                      <button
                        className="btn-primary flex items-center gap-2 !py-1.5 !px-4 text-body-sm"
                        onClick={() => handleAppealApprove(appeal.id)}
                        disabled={appeal.status !== 'pending'}
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                        通过
                      </button>
                      <button
                        className="btn-secondary flex items-center gap-2 !py-1.5 !px-4 text-body-sm !border-coral !text-coral hover:!bg-red-50"
                        onClick={() => handleAppealReject(appeal.id)}
                        disabled={appeal.status !== 'pending'}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        驳回
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false)
          setRejectingId(null)
        }}
        title="驳回内容"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="text-body-sm font-medium text-charcoal">违规类型</label>
            <select
              className="input-field mt-1"
              value={violationType}
              onChange={(e) => setViolationType(e.target.value)}
            >
              {violationOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-body-sm font-medium text-charcoal">审核备注</label>
            <textarea
              className="input-field mt-1 min-h-[100px] resize-none"
              placeholder="请输入驳回原因..."
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <button
              className="btn-secondary flex-1"
              onClick={() => {
                setShowRejectModal(false)
                setRejectingId(null)
              }}
            >
              取消
            </button>
            <button
              className="btn-primary flex-1 !bg-coral hover:!bg-red-600"
              onClick={handleRejectConfirm}
              disabled={!reviewNote.trim()}
            >
              确认驳回
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
