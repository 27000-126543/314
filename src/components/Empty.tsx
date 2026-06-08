import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'

interface EmptyProps {
  title: string
  description?: string
  icon?: ReactNode
}

export default function Empty({ title, description, icon }: EmptyProps) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center py-12">
      <div className="mb-4 text-warm-300">
        {icon || <Inbox className="h-12 w-12" strokeWidth={1.5} />}
      </div>
      <p className="text-body font-medium text-warm-400">{title}</p>
      {description && (
        <p className="mt-1 text-body-sm text-warm-300">{description}</p>
      )}
    </div>
  )
}
