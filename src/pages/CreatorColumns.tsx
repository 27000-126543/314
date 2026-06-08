import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Users, FileText, Pencil, Eye } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { mockColumns } from '@/data/mockData'
import Modal from '@/components/common/Modal'

export default function CreatorColumns() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const myColumns = mockColumns.filter((c) => c.creatorId === currentUser?.id)

  const [showModal, setShowModal] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formCover, setFormCover] = useState('')
  const [formPrice, setFormPrice] = useState('')

  const handleCreate = () => {
    setShowModal(false)
    setFormTitle('')
    setFormDesc('')
    setFormCover('')
    setFormPrice('')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div>
          <h1 className="font-display text-display-sm text-brand-700">管理专栏</h1>
          <p className="mt-1 text-body-sm text-warm-400">管理你的内容专栏</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="h-4 w-4" />
          创建新专栏
        </button>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {myColumns.map((col, i) => (
          <motion.div
            key={col.id}
            className="card-static overflow-hidden"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
          >
            <div className="aspect-video w-full overflow-hidden">
              <img
                src={col.coverImage}
                alt={col.title}
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
            <div className="p-5">
              <h3 className="text-heading font-semibold text-charcoal">{col.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-body-sm text-warm-400">{col.description}</p>
              <div className="mt-3 flex items-center gap-4 text-body-sm text-warm-400">
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {col.subscriberCount} 订阅
                </span>
                <span className="flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  {col.contentCount} 篇
                </span>
                <span className="badge-gold">¥{col.price}</span>
              </div>
              <div className="mt-4 flex gap-2">
                <button className="btn-secondary flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-body-sm">
                  <Pencil className="h-3.5 w-3.5" />
                  编辑
                </button>
                <button className="btn-ghost flex-1 flex items-center justify-center gap-1.5 border border-warm-200 px-3 py-2 text-body-sm">
                  <Eye className="h-3.5 w-3.5" />
                  查看内容
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {myColumns.length === 0 && (
        <div className="card-static py-16 text-center">
          <p className="text-warm-400">暂无专栏，点击上方按钮创建</p>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="创建新专栏">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-body-sm font-medium text-charcoal">专栏标题</label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="请输入专栏标题"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-body-sm font-medium text-charcoal">专栏描述</label>
            <textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="请输入专栏描述"
              className="input-field min-h-24 resize-y"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-body-sm font-medium text-charcoal">封面图片URL</label>
            <input
              type="text"
              value={formCover}
              onChange={(e) => setFormCover(e.target.value)}
              placeholder="请输入封面图片URL"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-body-sm font-medium text-charcoal">订阅价格</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-body font-medium text-warm-400">¥</span>
              <input
                type="number"
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
                className="input-field pl-8"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-secondary">
              取消
            </button>
            <button
              onClick={handleCreate}
              disabled={!formTitle.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              创建
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
