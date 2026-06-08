import type { ReactNode } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  change?: string
  changeType?: 'up' | 'down'
  icon?: ReactNode
}

export default function StatsCard({ title, value, change, changeType, icon }: StatsCardProps) {
  return (
    <div className="card-static flex items-center justify-between p-5">
      <div className="space-y-1">
        <p className="text-caption font-medium text-warm-400">{title}</p>
        <p className="text-heading font-semibold text-charcoal">{value}</p>
        {change && (
          <div className={`flex items-center gap-1 text-caption font-medium ${
            changeType === 'up' ? 'text-emerald-600' : 'text-coral'
          }`}>
            {changeType === 'up' ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" />
            )}
            <span>{change}</span>
          </div>
        )}
      </div>
      {icon && (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50">
          {icon}
        </div>
      )}
    </div>
  )
}
