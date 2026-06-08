import { useEffect, useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart, MessageSquare, Bookmark, Share2, Gift, Lock,
  Play, Pause, X, Send, Eye, AlertCircle,
} from 'lucide-react'
import { useContentStore } from '@/stores/contentStore'
import { useAuthStore } from '@/stores/authStore'
import { useInteractionStore } from '@/stores/interactionStore'
import { useEarningsStore } from '@/stores/earningsStore'
import { mockComments, mockColumns } from '@/data/mockData'
import Modal from '@/components/common/Modal'
import type { Comment } from '@/types'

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

const presetAmounts = [5, 10, 20, 50]

const CREATOR_SHARE = 0.7

export default function ContentDetail() {
  const { contentId } = useParams<{ contentId: string }>()
  const { contents, loadContents, likeContent, refreshContents } = useContentStore()
  const { currentUser } = useAuthStore()
  const { hasPurchased, purchaseContent, purchaseColumn, rewardContent } = useInteractionStore()
  const { addRevenue } = useEarningsStore()

  const [liked, setLiked] = useState(false)
  const [bookmarked, setBookmarked] = useState(false)
  const [following, setFollowing] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [subscribeColumn, setSubscribeColumn] = useState(false)
  const [showRewardDrawer, setShowRewardDrawer] = useState(false)
  const [rewardAmount, setRewardAmount] = useState<number | null>(null)
  const [customReward, setCustomReward] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState<Comment[]>([])
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (contents.length === 0) loadContents()
  }, [contents.length, loadContents])

  useEffect(() => {
    refreshContents()
  }, [refreshContents])

  const content = useMemo(() => {
    return contents.find((c) => c.id === contentId)
  }, [contents, contentId])

  useEffect(() => {
    if (content) {
      const related = mockComments.filter((c) => c.contentId === content.id)
      setComments(related)
    }
  }, [content])

  if (!content) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <div className="text-center">
          <p className="text-body-lg text-warm-400">内容不存在或已下架</p>
          <Link to="/" className="btn-primary mt-4 inline-block">返回首页</Link>
        </div>
      </div>
    )
  }

  const isPaid = content.paymentType !== 'free'
  const alreadyPurchased = hasPurchased(content.id, content.columnId)
  const canReadFull = !isPaid || alreadyPurchased
  const previewText = content.body.slice(0, 200)

  const column = content.columnId ? mockColumns.find((c) => c.id === content.columnId) : null

  const handleLike = () => {
    if (!liked) {
      likeContent(content.id)
      setLiked(true)
    }
  }

  const handlePurchase = () => {
    if (!currentUser) return

    if (subscribeColumn && column) {
      purchaseColumn(column.id, column.price, currentUser.id)
      const creatorRevenue = Math.round(column.price * CREATOR_SHARE * 100) / 100
      addRevenue(creatorRevenue)
    } else {
      purchaseContent(content.id, content.price, currentUser.id)
      const creatorRevenue = Math.round(content.price * CREATOR_SHARE * 100) / 100
      addRevenue(creatorRevenue)
    }
    setShowPaymentModal(false)
    setToastMessage('购买成功！')
    setShowToast(true)
    setTimeout(() => setShowToast(false), 2500)
  }

  const handleReward = () => {
    const amount = rewardAmount ?? (customReward ? parseFloat(customReward) : 0)
    if (!amount || amount <= 0 || isNaN(amount)) return

    const success = rewardContent(content.id, amount, currentUser?.id ?? 'anon')
    if (success) {
      const creatorRevenue = Math.round(amount * CREATOR_SHARE * 100) / 100
      addRevenue(creatorRevenue)
      refreshContents()
      setShowRewardDrawer(false)
      setToastMessage('打赏成功！已实时到账')
      setShowToast(true)
      setRewardAmount(null)
      setCustomReward('')
      setTimeout(() => setShowToast(false), 2500)
    }
  }

  const handleAddComment = () => {
    if (!commentText.trim()) return
    const newComment: Comment = {
      id: `cm${Date.now()}`,
      contentId: content.id,
      userId: currentUser?.id ?? 'anon',
      username: currentUser?.username ?? '匿名用户',
      userAvatar: currentUser?.avatar ?? '',
      body: commentText.trim(),
      createdAt: new Date().toISOString(),
    }
    setComments((prev) => [...prev, newComment])
    setCommentText('')
  }

  const bars = Array.from({ length: 40 }, (_, i) => {
    const h = 12 + Math.sin(i * 0.5) * 16 + Math.random() * 12
    return h
  })

  const payPrice = subscribeColumn && column ? column.price : content.price
  const payLabel = subscribeColumn && column ? `订阅专栏 · ¥${column.price}` : `单篇购买 · ¥${content.price}`

  return (
    <div className="min-h-screen bg-ivory pb-24">
      <div className="relative h-72 w-full overflow-hidden sm:h-80 md:h-96">
        <img
          src={content.coverImage}
          alt={content.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/20 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className={typeBadgeClass[content.type]}>{typeLabels[content.type]}</span>
            {content.tags.map((tag) => (
              <span key={tag} className="badge-tag bg-white/15 text-ivory backdrop-blur-sm">{tag}</span>
            ))}
            {isPaid && (
              <span className="badge-tag bg-gold-400 text-brand-800 font-semibold">
                <Lock className="mr-1 h-3 w-3" />¥{content.price}
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-display text-ivory drop-shadow-md">{content.title}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <div className="flex items-center justify-between border-b border-warm-200 py-4">
          <div className="flex items-center gap-3">
            <img
              src={content.authorAvatar}
              alt={content.authorName}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-gold-400/30"
            />
            <div>
              <p className="text-body font-medium text-charcoal">{content.authorName}</p>
              <p className="text-caption text-warm-400">{content.views.toLocaleString()} 浏览</p>
            </div>
          </div>
          <button
            onClick={() => setFollowing(!following)}
            className={following ? 'btn-secondary text-body-sm px-4 py-1.5' : 'btn-primary text-body-sm px-4 py-1.5'}
          >
            {following ? '已关注' : '+ 关注'}
          </button>
        </div>

        <div className="py-6">
          {content.type === 'article' && (
            <article className="prose prose-warm max-w-none text-body leading-relaxed text-charcoal">
              {canReadFull ? (
                <p className="whitespace-pre-wrap text-body-lg leading-relaxed text-charcoal">{content.body}</p>
              ) : (
                <div className="relative">
                  <p className="whitespace-pre-wrap text-body-lg leading-relaxed text-charcoal">{previewText}</p>
                  <div className="relative mt-4">
                    <div className="filter blur-md select-none" aria-hidden="true">
                      <p className="text-body-lg text-charcoal">{content.body.slice(200, 400)}</p>
                    </div>
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-ivory/60 backdrop-blur-sm">
                      <Lock className="mb-2 h-8 w-8 text-gold-400" />
                      <p className="text-body font-medium text-brand-700">剩余内容需付费查看</p>
                      <button
                        onClick={() => setShowPaymentModal(true)}
                        className="btn-gold mt-3"
                      >
                        购买全文 · ¥{content.price}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </article>
          )}

          {content.type === 'video' && (
            canReadFull ? (
              <div className="mb-4 overflow-hidden rounded-brand bg-charcoal">
                <div className="relative flex aspect-video items-center justify-center">
                  <img src={content.coverImage} alt={content.title} className="absolute inset-0 h-full w-full object-cover opacity-60" />
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gold-400/90 text-brand-800 shadow-elevated transition-transform hover:scale-105"
                  >
                    {playing ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 ml-1" />}
                  </button>
                </div>
                {playing && (
                  <div className="px-4 py-3">
                    <p className="text-body-sm text-ivory">{content.body}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mb-4 overflow-hidden rounded-brand bg-charcoal">
                <div className="relative flex aspect-video items-center justify-center">
                  <img src={content.coverImage} alt={content.title} className="absolute inset-0 h-full w-full object-cover opacity-30" />
                  <div className="relative z-10 flex flex-col items-center">
                    <Lock className="mb-3 h-12 w-12 text-gold-400" />
                    <p className="text-body font-medium text-ivory">视频内容需付费观看</p>
                    <button
                      onClick={() => setShowPaymentModal(true)}
                      className="btn-gold mt-3"
                    >
                      购买视频 · ¥{content.price}
                    </button>
                  </div>
                </div>
              </div>
            )
          )}

          {content.type === 'audio' && (
            canReadFull ? (
              <div className="mb-4 rounded-brand bg-gradient-to-r from-brand-800 to-brand-700 p-6">
                <div className="mb-4 flex items-center gap-4">
                  <img src={content.coverImage} alt={content.title} className="h-16 w-16 rounded-brand object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-body font-medium text-ivory">{content.title}</p>
                    <p className="text-caption text-brand-200">{content.authorName}</p>
                  </div>
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-400 text-brand-800 transition-transform hover:scale-105"
                  >
                    {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
                  </button>
                </div>
                <div className="flex items-end gap-[3px] px-2">
                  {bars.map((h, i) => (
                    <motion.div
                      key={i}
                      className={`w-1 rounded-full ${playing ? 'bg-gold-400' : 'bg-brand-400'}`}
                      initial={{ height: 4 }}
                      animate={{ height: playing ? h : 4 }}
                      transition={{
                        duration: 0.4,
                        repeat: playing ? Infinity : 0,
                        repeatType: 'reverse',
                        delay: i * 0.03,
                      }}
                    />
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between text-caption text-brand-200">
                  <span>0:00</span>
                  <div className="mx-3 h-1 flex-1 rounded-full bg-brand-600">
                    <div className="h-1 w-1/3 rounded-full bg-gold-400" />
                  </div>
                  <span>3:42</span>
                </div>
              </div>
            ) : (
              <div className="mb-4 rounded-brand bg-gradient-to-r from-brand-800 to-brand-700 p-6">
                <div className="flex flex-col items-center py-6">
                  <Lock className="mb-3 h-12 w-12 text-gold-400" />
                  <p className="text-body font-medium text-ivory">音频内容需付费收听</p>
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    className="btn-gold mt-3"
                  >
                    购买音频 · ¥{content.price}
                  </button>
                </div>
              </div>
            )
          )}

          {isPaid && !canReadFull && content.type === 'article' && (
            <div className="relative mt-4 rounded-brand border border-warm-200 bg-white p-6 text-center">
              <Lock className="mx-auto mb-2 h-8 w-8 text-gold-400" />
              <p className="text-body font-medium text-brand-700">此内容需付费查看</p>
              <button onClick={() => setShowPaymentModal(true)} className="btn-gold mt-3">
                购买内容 · ¥{content.price}
              </button>
            </div>
          )}
        </div>

        <section className="border-t border-warm-200 pt-6">
          <h3 className="mb-4 font-display text-heading text-brand-700">
            评论 <span className="text-warm-400">({comments.length})</span>
          </h3>
          {comments.length === 0 ? (
            <p className="py-8 text-center text-body-sm text-warm-400">暂无评论，来发表第一条吧</p>
          ) : (
            <ul className="space-y-4">
              {comments.map((c) => (
                <li key={c.id} className="flex gap-3">
                  <img src={c.userAvatar} alt={c.username} className="h-8 w-8 shrink-0 rounded-full object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-body-sm font-medium text-charcoal">{c.username}</span>
                      <span className="text-caption text-warm-400">
                        {new Date(c.createdAt).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                    <p className="mt-1 text-body-sm text-charcoal">{c.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
              placeholder="写下你的评论..."
              className="input-field flex-1"
            />
            <button onClick={handleAddComment} className="btn-primary px-4">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-warm-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-around px-4 py-3">
          <button onClick={handleLike} className="flex flex-col items-center gap-0.5">
            <Heart className={`h-5 w-5 ${liked ? 'fill-coral text-coral' : 'text-warm-400'}`} />
            <span className="text-caption text-warm-400">{content.likes + (liked ? 1 : 0)}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5">
            <MessageSquare className="h-5 w-5 text-warm-400" />
            <span className="text-caption text-warm-400">{comments.length}</span>
          </button>
          <button onClick={() => setBookmarked(!bookmarked)} className="flex flex-col items-center gap-0.5">
            <Bookmark className={`h-5 w-5 ${bookmarked ? 'fill-gold-400 text-gold-400' : 'text-warm-400'}`} />
            <span className="text-caption text-warm-400">收藏</span>
          </button>
          <button className="flex flex-col items-center gap-0.5">
            <Share2 className="h-5 w-5 text-warm-400" />
            <span className="text-caption text-warm-400">分享</span>
          </button>
          <button onClick={() => setShowRewardDrawer(true)} className="flex flex-col items-center gap-0.5">
            <Gift className="h-5 w-5 text-gold-400" />
            <span className="text-caption text-gold-600">打赏 {content.rewards > 0 ? `(${content.rewards})` : ''}</span>
          </button>
        </div>
      </div>

      <Modal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)} title="购买内容">
        <div className="space-y-4">
          <div className="rounded-brand bg-warm-50 p-4">
            <p className="text-body font-medium text-charcoal">{content.title}</p>
            <p className="mt-1 text-body-sm text-warm-400">{content.authorName}</p>
          </div>

          <button
            onClick={() => setSubscribeColumn(false)}
            className={`w-full rounded-brand border-2 p-4 text-left transition-all ${
              !subscribeColumn ? 'border-brand-700 bg-brand-50' : 'border-warm-200 hover:border-warm-300'
            }`}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-body font-medium text-charcoal">单篇购买</span>
              <span className="font-display text-heading text-gold-500">¥{content.price}</span>
            </div>
          </button>

          {column && (
            <button
              onClick={() => setSubscribeColumn(true)}
              className={`w-full rounded-brand border-2 p-4 text-left transition-all ${
                subscribeColumn ? 'border-brand-700 bg-brand-50' : 'border-warm-200 hover:border-warm-300'
              }`}
            >
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-body font-medium text-charcoal">订阅专栏更划算</span>
                  <p className="mt-0.5 text-caption text-warm-400">解锁专栏全部{column.contentCount}篇内容</p>
                </div>
                <span className="font-display text-heading text-gold-500">¥{column.price}</span>
              </div>
            </button>
          )}

          <div className="rounded-brand bg-warm-50 p-3">
            <p className="text-caption text-warm-400">平台分成：70%归创作者，30%平台服务费</p>
          </div>

          <button
            onClick={handlePurchase}
            className="btn-gold w-full"
          >
            确认支付 · {payLabel}
          </button>
        </div>
      </Modal>

      <AnimatePresence>
        {showRewardDrawer && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRewardDrawer(false)}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-white p-6 shadow-elevated"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-heading text-brand-700">打赏创作者</h3>
                <button onClick={() => setShowRewardDrawer(false)} className="rounded-full p-1 text-warm-400 hover:bg-warm-50">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mb-4 grid grid-cols-4 gap-3">
                {presetAmounts.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => { setRewardAmount(amt); setCustomReward('') }}
                    className={`rounded-brand py-3 text-body font-semibold transition-all ${
                      rewardAmount === amt
                        ? 'bg-gold-400 text-brand-800 shadow-card'
                        : 'bg-warm-50 text-charcoal hover:bg-warm-100'
                    }`}
                  >
                    ¥{amt}
                  </button>
                ))}
              </div>
              <div className="mb-4">
                <input
                  value={customReward}
                  onChange={(e) => { setCustomReward(e.target.value); setRewardAmount(null) }}
                  placeholder="自定义金额（需大于0）"
                  type="number"
                  min="1"
                  className="input-field"
                />
                {customReward && (parseFloat(customReward) <= 0 || isNaN(parseFloat(customReward))) && (
                  <p className="mt-1 flex items-center gap-1 text-caption text-coral">
                    <AlertCircle className="h-3 w-3" />
                    打赏金额必须大于0
                  </p>
                )}
              </div>
              <button
                onClick={handleReward}
                disabled={
                  (() => {
                    const amt = rewardAmount ?? (customReward ? parseFloat(customReward) : 0)
                    return !amt || amt <= 0 || isNaN(amt)
                  })()
                }
                className="btn-gold w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                确认打赏 ¥{rewardAmount ?? (customReward || 0)}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showToast && (
          <motion.div
            className="fixed left-1/2 top-20 z-[60] -translate-x-1/2 rounded-brand bg-brand-700 px-6 py-3 text-body font-medium text-gold-400 shadow-elevated"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
