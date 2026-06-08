import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Camera, PenTool, Crown, Eye, ShoppingBag, Heart } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useContentStore } from '@/stores/contentStore'
import { useInteractionStore } from '@/stores/interactionStore'
import { mockUsers, mockColumns } from '@/data/mockData'
import ContentCard from '@/components/common/ContentCard'

const tabs = [
  { key: 'browse', label: '我的浏览', icon: Eye },
  { key: 'purchase', label: '我的购买', icon: ShoppingBag },
  { key: 'follow', label: '我的关注', icon: Heart },
] as const

type TabKey = typeof tabs[number]['key']

const creatorLevels = ['新手创作者', '成长创作者', '优秀创作者', '资深创作者', '金牌创作者', '钻石创作者']

export default function Profile() {
  const { currentUser, becomeCreator } = useAuthStore()
  const { contents } = useContentStore()
  const { getUserPurchases } = useInteractionStore()
  const [activeTab, setActiveTab] = useState<TabKey>('browse')

  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <div className="text-center">
          <p className="text-body-lg text-warm-400">请先登录</p>
          <Link to="/login" className="btn-primary mt-4 inline-block">前往登录</Link>
        </div>
      </div>
    )
  }

  const browseContents = contents.length > 0 ? contents.slice(0, 6) : []
  const purchases = getUserPurchases(currentUser.id)
  const followedCreators = mockUsers.filter((u) => u.isCreator).slice(0, 5)

  return (
    <div className="min-h-screen bg-ivory pb-12">
      <div className="bg-brand-700 px-6 pb-16 pt-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col items-center">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.username}
                className="h-24 w-24 rounded-full border-4 border-white object-cover"
              />
              <button className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-gold-400 text-brand-700 shadow-card">
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <h2 className="mt-4 font-display text-heading text-white">{currentUser.username}</h2>
            <p className="mt-1 text-body-sm text-brand-200">{currentUser.bio || '这个人很懒，还没有写简介'}</p>
            <div className="mt-2">
              {currentUser.isCreator ? (
                <span className="badge-gold inline-flex items-center gap-1 bg-gold-400/20 text-gold-400">
                  <Crown className="h-3.5 w-3.5" />
                  {creatorLevels[currentUser.creatorLevel] || '创作者'}
                </span>
              ) : (
                <span className="badge-tag bg-white/10 text-brand-200">普通用户</span>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-8 text-white">
            <div className="text-center">
              <p className="text-heading font-semibold">{currentUser.followers.toLocaleString()}</p>
              <p className="text-caption text-brand-200">粉丝</p>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-heading font-semibold">{currentUser.following}</p>
              <p className="text-caption text-brand-200">关注</p>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-heading font-semibold">128</p>
              <p className="text-caption text-brand-200">获赞</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4">
        <div className="-mt-8">
          {!currentUser.isCreator ? (
            <div className="card-static mb-6 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-charcoal">成为创作者</h3>
                  <p className="mt-1 text-body-sm text-warm-400">创作优质内容，获得收益回报</p>
                </div>
                <button onClick={becomeCreator} className="btn-gold flex items-center gap-2">
                  <PenTool className="h-4 w-4" />
                  成为创作者
                </button>
              </div>
            </div>
          ) : (
            <div className="card-static mb-6 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Crown className="h-6 w-6 text-gold-400" />
                  <div>
                    <h3 className="font-semibold text-charcoal">
                      {creatorLevels[currentUser.creatorLevel] || '创作者'}
                    </h3>
                    <p className="text-body-sm text-warm-400">继续创作优质内容提升等级</p>
                  </div>
                </div>
                <Link to="/creator" className="btn-secondary">
                  创作者中心
                </Link>
              </div>
            </div>
          )}

          <div className="card-static overflow-hidden">
            <div className="flex border-b border-warm-100">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex flex-1 items-center justify-center gap-2 px-4 py-3.5 text-body-sm font-medium transition-colors ${
                    activeTab === tab.key
                      ? 'border-b-2 border-brand-700 text-brand-700'
                      : 'text-warm-400 hover:text-charcoal'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-5">
              {activeTab === 'browse' && (
                <div>
                  {browseContents.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {browseContents.map((content) => (
                        <ContentCard key={content.id} content={content} />
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-warm-400">
                      <Eye className="mx-auto h-10 w-10 text-warm-300" />
                      <p className="mt-3 text-body-sm">暂无浏览记录</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'purchase' && (
                <div>
                  {purchases.length > 0 ? (
                    <div className="space-y-3">
                      {purchases.map((purchase) => {
                        const isColumn = purchase.contentId.startsWith('col')
                        const content = contents.find((c) => c.id === purchase.contentId)
                        const column = isColumn ? mockColumns.find((c) => c.id === purchase.contentId) : null
                        const title = isColumn ? (column?.title || '未知专栏') : (content?.title || '未知内容')
                        const coverImage = isColumn ? column?.coverImage : content?.coverImage
                        return (
                          <div
                            key={purchase.id}
                            className="flex items-center gap-4 rounded-brand border border-warm-100 p-4"
                          >
                            {coverImage && (
                              <img
                                src={coverImage}
                                alt={title}
                                className="h-16 w-24 rounded-brand object-cover"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="truncate text-body font-medium text-charcoal">
                                {title}
                              </h4>
                              <p className="mt-1 text-caption text-warm-400">
                                {new Date(purchase.createdAt).toLocaleDateString('zh-CN')}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className={`badge-tag ${purchase.type === 'column' ? 'badge-gold' : 'badge-brand'}`}>
                                {purchase.type === 'column' ? '专栏' : '付费'}
                              </span>
                              <p className="mt-1 text-body-sm font-semibold text-brand-700">
                                ¥{purchase.amount}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-warm-400">
                      <ShoppingBag className="mx-auto h-10 w-10 text-warm-300" />
                      <p className="mt-3 text-body-sm">暂无购买记录</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'follow' && (
                <div>
                  {followedCreators.length > 0 ? (
                    <div className="space-y-3">
                      {followedCreators.map((creator) => (
                        <div
                          key={creator.id}
                          className="flex items-center gap-4 rounded-brand border border-warm-100 p-4"
                        >
                          <img
                            src={creator.avatar}
                            alt={creator.username}
                            className="h-12 w-12 rounded-full object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-body font-medium text-charcoal">{creator.username}</h4>
                            <p className="mt-0.5 text-caption text-warm-400">{creator.bio}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-caption text-warm-400">
                              {creator.followers > 10000
                                ? `${(creator.followers / 10000).toFixed(1)}万`
                                : creator.followers.toLocaleString()}{' '}
                              粉丝
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-warm-400">
                      <Heart className="mx-auto h-10 w-10 text-warm-300" />
                      <p className="mt-3 text-body-sm">暂无关注的创作者</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
