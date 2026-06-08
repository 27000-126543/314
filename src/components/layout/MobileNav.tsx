import { NavLink } from 'react-router-dom'
import { Home, Compass, PenTool, User, MoreHorizontal } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

const tabs = [
  { to: '/', icon: Home, label: '首页', creatorOnly: false },
  { to: '/search', icon: Compass, label: '发现', creatorOnly: false },
  { to: '/creator', icon: PenTool, label: '创作', creatorOnly: true },
  { to: '/profile', icon: User, label: '我的', creatorOnly: false },
  { to: '/more', icon: MoreHorizontal, label: '更多', creatorOnly: false },
]

export default function MobileNav() {
  const { currentUser } = useAuthStore()
  const isCreator = currentUser?.isCreator ?? false

  const visibleTabs = tabs.filter((tab) => !tab.creatorOnly || isCreator)

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-warm-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="flex items-center justify-around px-2 py-2">
        {visibleTabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 text-caption transition-colors duration-200 ${
                isActive ? 'text-brand-700' : 'text-warm-400'
              }`
            }
          >
            <tab.icon className="h-5 w-5" />
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
