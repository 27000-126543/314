import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Video, Music, X, Shield, Info } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useContentStore } from '@/stores/contentStore'
import { mockColumns } from '@/data/mockData'
import type { ContentType, PaymentType } from '@/types'

const contentTypes: { value: ContentType; label: string; icon: typeof FileText }[] = [
  { value: 'article', label: '图文', icon: FileText },
  { value: 'video', label: '视频', icon: Video },
  { value: 'audio', label: '音频', icon: Music },
]

const paymentTypes: { value: PaymentType; label: string }[] = [
  { value: 'free', label: '免费' },
  { value: 'paid', label: '单篇付费' },
  { value: 'column', label: '加入专栏' },
]

const presetTags = ['人工智能', '科技趋势', '深度学习', '编程', '美食', '旅行', '音乐', '投资', '摄影', '设计', '健康', '教育']

export default function CreatorUpload() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const uploadContent = useContentStore((s) => s.uploadContent)

  const [type, setType] = useState<ContentType>('article')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [paymentType, setPaymentType] = useState<PaymentType>('free')
  const [price, setPrice] = useState('')
  const [columnId, setColumnId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showToast, setShowToast] = useState(false)

  const myColumns = mockColumns.filter((c) => c.creatorId === currentUser?.id)

  const addTag = (tag: string) => {
    const trimmed = tag.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
    }
    setTagInput('')
  }

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTag(tagInput)
    }
  }

  const handleSubmit = async () => {
    if (!title.trim() || !body.trim()) return
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 600))
    uploadContent(
      {
        type,
        title: title.trim(),
        body: body.trim(),
        coverImage: coverImage.trim() || `https://picsum.photos/seed/${Date.now()}/800/400`,
        tags,
        paymentType,
        price: paymentType === 'paid' ? Number(price) : undefined,
        columnId: paymentType === 'column' ? columnId : undefined,
      },
      currentUser!.id,
      currentUser!.username,
      currentUser!.avatar,
    )
    setSubmitting(false)
    setShowToast(true)
    setTimeout(() => {
      setShowToast(false)
      navigate('/creator')
    }, 1500)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="font-display text-display-sm text-brand-700">发布内容</h1>
        <p className="mt-1 text-body-sm text-warm-400">创建新内容并提交审核</p>
      </motion.div>

      <motion.div
        className="card-static space-y-6 p-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <div>
          <label className="mb-2 block text-body font-medium text-charcoal">内容类型</label>
          <div className="grid grid-cols-3 gap-3">
            {contentTypes.map((ct) => (
              <button
                key={ct.value}
                type="button"
                onClick={() => setType(ct.value)}
                className={`flex flex-col items-center gap-2 rounded-brand border-2 p-4 transition-all duration-200 ${
                  type === ct.value
                    ? 'border-brand-700 bg-brand-50 text-brand-700'
                    : 'border-warm-200 bg-white text-warm-400 hover:border-warm-300'
                }`}
              >
                <ct.icon className="h-6 w-6" />
                <span className="text-body-sm font-medium">{ct.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-body font-medium text-charcoal">标题</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="请输入内容标题"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-2 block text-body font-medium text-charcoal">正文</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="请输入内容正文"
            className="input-field min-h-64 resize-y"
          />
        </div>

        <div>
          <label className="mb-2 block text-body font-medium text-charcoal">封面图片</label>
          <input
            type="text"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="请输入封面图片URL"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-2 block text-body font-medium text-charcoal">标签</label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span key={tag} className="badge-gold flex items-center gap-1">
                {tag}
                <button type="button" onClick={() => removeTag(tag)} className="hover:text-brand-700">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="输入标签后按回车添加"
              className="input-field flex-1"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {presetTags
              .filter((t) => !tags.includes(t))
              .map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addTag(tag)}
                  className="badge-tag border border-warm-200 text-warm-400 transition-colors hover:border-brand-400 hover:text-brand-600"
                >
                  + {tag}
                </button>
              ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-body font-medium text-charcoal">付费方式</label>
          <div className="grid grid-cols-3 gap-3">
            {paymentTypes.map((pt) => (
              <button
                key={pt.value}
                type="button"
                onClick={() => setPaymentType(pt.value)}
                className={`rounded-brand border-2 px-4 py-3 text-body-sm font-medium transition-all duration-200 ${
                  paymentType === pt.value
                    ? 'border-brand-700 bg-brand-50 text-brand-700'
                    : 'border-warm-200 bg-white text-warm-400 hover:border-warm-300'
                }`}
              >
                {pt.label}
              </button>
            ))}
          </div>

          {paymentType === 'paid' && (
            <div className="mt-3">
              <label className="mb-1 block text-body-sm text-warm-400">定价</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-body font-medium text-warm-400">¥</span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="input-field pl-8"
                />
              </div>
            </div>
          )}

          {paymentType === 'column' && (
            <div className="mt-3">
              <label className="mb-1 block text-body-sm text-warm-400">选择专栏</label>
              <select
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                className="input-field"
              >
                <option value="">请选择专栏</option>
                {myColumns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}（¥{col.price}）
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="rounded-brand bg-warm-50 p-4">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <div className="text-body-sm text-warm-400">
              <p>平台分成70%归创作者，30%平台服务费</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-warm-100 pt-4">
          <div className="flex items-center gap-1.5 text-body-sm text-brand-600">
            <Shield className="h-4 w-4" />
            <span>提交后系统将自动生成电子版权证书</span>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || !title.trim() || !body.trim()}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? '提交中...' : '提交审核'}
          </button>
        </div>
      </motion.div>

      {showToast && (
        <motion.div
          className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-brand bg-brand-700 px-6 py-3 text-white shadow-elevated"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <span className="text-body font-medium">提交成功，正在审核中</span>
        </motion.div>
      )}
    </div>
  )
}
