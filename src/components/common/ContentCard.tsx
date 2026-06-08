import { Link } from 'react-router-dom'
import { Eye, Heart, MessageCircle, Lock } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Content } from '@/types'

interface ContentCardProps {
  content: Content
}

const typeLabels: Record<Content['type'], string> = {
  article: '文章',
  video: '视频',
  audio: '音频',
}

const typeBadgeClass: Record<Content['type'], string> = {
  article: 'badge-brand',
  video: 'badge-gold',
  audio: 'badge-coral',
}

export default function ContentCard({ content }: ContentCardProps) {
  const isPaid = content.paymentType !== 'free'

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 4px 16px rgba(26,60,52,0.1), 0 8px 24px rgba(26,60,52,0.06)' }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/content/${content.id}`} className="card-static block overflow-hidden">
        <div className="relative aspect-video w-full overflow-hidden">
          <img
            src={content.coverImage}
            alt={content.title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <span className={`badge-tag absolute left-3 top-3 ${typeBadgeClass[content.type]}`}>
            {typeLabels[content.type]}
          </span>
          {isPaid && (
            <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-gold-400 px-2.5 py-0.5 text-caption font-semibold text-brand-700">
              <Lock className="h-3 w-3" />
              ¥{content.price}
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="line-clamp-2 text-body font-semibold text-charcoal">{content.title}</h3>
          <p className="mt-1.5 line-clamp-2 text-body-sm text-warm-400">{content.summary}</p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {content.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="badge-tag bg-warm-50 text-warm-400">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src={content.authorAvatar}
                alt={content.authorName}
                className="h-6 w-6 rounded-full object-cover"
              />
              <span className="text-caption font-medium text-warm-400">{content.authorName}</span>
            </div>
            <div className="flex items-center gap-3 text-caption text-warm-400">
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />{content.views}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" />{content.likes}
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5" />{content.comments}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
