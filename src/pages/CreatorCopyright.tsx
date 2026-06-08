import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Eye } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useContentStore } from '@/stores/contentStore'
import { mockCopyrightCerts } from '@/data/mockData'
import Modal from '@/components/common/Modal'
import type { CopyrightCert, Content } from '@/types'

export default function CreatorCopyright() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const { contents, loadContents } = useContentStore()
  const [selectedCert, setSelectedCert] = useState<(CopyrightCert & { contentTitle: string; contentStatus: string }) | null>(null)

  useEffect(() => {
    loadContents()
  }, [loadContents])

  const myCertData = useMemo(() => {
    const myContentIds = new Set(
      contents.filter((c) => c.authorId === currentUser?.id).map((c) => c.id),
    )
    return mockCopyrightCerts
      .filter((cert) => myContentIds.has(cert.contentId))
      .map((cert) => {
        const content = contents.find((c) => c.id === cert.contentId)
        const contentStatus = contents.find((c) => c.id === cert.contentId)?.status ?? 'pending'
        return { ...cert, contentTitle: content?.title ?? '未知内容', contentStatus }
      })
  }, [contents, currentUser?.id])

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="font-display text-display-sm text-brand-700">版权存证</h1>
        <p className="mt-1 text-body-sm text-warm-400">查看你的电子版权证书</p>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {myCertData.map((cert, i) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
          >
            <div className={`relative overflow-hidden rounded-brand border-2 border-gold-400 bg-white shadow-card${cert.contentStatus === 'rejected' ? ' opacity-50' : ''}`}>
              <div className="absolute left-0 top-0 h-8 w-8 border-b-2 border-r-2 border-gold-400" />
              <div className="absolute right-0 top-0 h-8 w-8 border-b-2 border-l-2 border-gold-400" />
              <div className="absolute bottom-0 left-0 h-8 w-8 border-t-2 border-r-2 border-gold-400" />
              <div className="absolute bottom-0 right-0 h-8 w-8 border-t-2 border-l-2 border-gold-400" />

              <div className="p-6">
                <div className="mb-4 flex items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-50">
                    <Shield className="h-7 w-7 text-gold-500" />
                  </div>
                </div>

                <h3 className="mb-1 text-center text-body font-semibold text-charcoal">{cert.contentTitle}</h3>

                <div className="mt-4 space-y-2 border-t border-gold-100 pt-4">
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-warm-400">证书编号</span>
                    <span className="font-mono text-brand-700">{cert.certNumber}</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-warm-400">证书状态</span>
                    {cert.contentStatus === 'approved' ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-caption font-medium text-emerald-600">证书有效</span>
                    ) : cert.contentStatus === 'rejected' ? (
                      <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-caption font-medium text-red-500">证书无效</span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-caption font-medium text-amber-600">待生效</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-warm-400">内容哈希</span>
                    <span className="font-mono text-caption text-warm-400" title={cert.contentHash}>
                      {cert.contentHash.slice(0, 20)}…
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-warm-400">签发日期</span>
                    <span className="text-charcoal">
                      {new Date(cert.issuedAt).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedCert(cert)}
                  className="btn-gold mt-5 flex w-full items-center justify-center gap-2 py-2 text-body-sm"
                >
                  <Eye className="h-4 w-4" />
                  查看证书
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {myCertData.length === 0 && (
        <div className="card-static py-16 text-center">
          <p className="text-warm-400">暂无版权证书</p>
        </div>
      )}

      <Modal
        isOpen={!!selectedCert}
        onClose={() => setSelectedCert(null)}
        title="电子版权证书"
        size="lg"
      >
        {selectedCert && (
          <div className="relative overflow-hidden rounded-brand border-2 border-gold-400 bg-white p-8">
            <div className="absolute left-0 top-0 h-12 w-12 border-b-2 border-r-2 border-gold-400" />
            <div className="absolute right-0 top-0 h-12 w-12 border-b-2 border-l-2 border-gold-400" />
            <div className="absolute bottom-0 left-0 h-12 w-12 border-t-2 border-r-2 border-gold-400" />
            <div className="absolute bottom-0 right-0 h-12 w-12 border-t-2 border-l-2 border-gold-400" />

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-50">
                <Shield className="h-8 w-8 text-gold-500" />
              </div>
              <h2 className="font-display text-display-sm text-brand-700">电子版权证书</h2>
              <p className="mt-1 text-body-sm text-warm-400">Digital Copyright Certificate</p>

              <div className="mx-auto mt-6 max-w-sm space-y-3 text-left">
                <div className="flex justify-between border-b border-warm-100 pb-2">
                  <span className="text-warm-400">作品名称</span>
                  <span className="font-medium text-charcoal">{selectedCert.contentTitle}</span>
                </div>
                <div className="flex justify-between border-b border-warm-100 pb-2">
                  <span className="text-warm-400">证书编号</span>
                  <span className="font-mono font-medium text-brand-700">{selectedCert.certNumber}</span>
                </div>
                <div className="flex justify-between border-b border-warm-100 pb-2">
                  <span className="text-warm-400">内容哈希</span>
                  <span className="font-mono text-body-sm text-charcoal break-all">{selectedCert.contentHash}</span>
                </div>
                <div className="flex justify-between border-b border-warm-100 pb-2">
                  <span className="text-warm-400">签发日期</span>
                  <span className="font-medium text-charcoal">
                    {new Date(selectedCert.issuedAt).toLocaleDateString('zh-CN')}
                  </span>
                </div>
                <div className="flex justify-between pb-2">
                  <span className="text-warm-400">签发机构</span>
                  <span className="font-medium text-charcoal">内容平台版权中心</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-warm-400">证书状态</span>
                  {selectedCert.contentStatus === 'approved' ? (
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-caption font-medium text-emerald-600">证书有效</span>
                  ) : selectedCert.contentStatus === 'rejected' ? (
                    <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-caption font-medium text-red-500">证书无效</span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-caption font-medium text-amber-600">待生效</span>
                  )}
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-gold-400 bg-gold-50">
                  <div className="text-center">
                    <Shield className="mx-auto h-6 w-6 text-gold-600" />
                    <span className="text-caption font-bold text-gold-700">认证</span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-caption text-warm-400">
                本证书由系统自动生成，证明作品已在平台完成版权存证登记
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
