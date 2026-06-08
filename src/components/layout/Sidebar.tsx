import { NavLink } from 'react-router-dom'
import { Home, Compass, PenTool, Wallet, Shield, LayoutDashboard, User, LogOut } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

const navItems = [
  { to: '/', icon: Home, label: '首页', show: 'always' as const },
  { to: '/search', icon: Compass, label: '发现', show: 'always' as const },
  { to: '/creator', icon: PenTool, label: '创作者中心', show: 'isCreator' as const },
  { to: '/earnings', icon: Wallet, label: '收益', show: 'isCreator' as const },
  { to: '/review', icon: Shield, label: '审核', show: 'isReviewer' as const },
  { to: '/admin', icon: LayoutDashboard, label: '管理', show: 'isAdmin' as const },
  { to: '/profile', icon: User, label: '个人中心', show: 'always' as const },
]

export default function Sidebar() {
  const { currentUser, logout } = useAuthStore()

  const isCreator = currentUser?.isCreator ?? false
  const isReviewer = currentUser?.role === 'reviewer' || currentUser?.role === 'admin'
  const isAdmin = currentUser?.role === 'admin'

  const roleFlags = { isCreator, isReviewer, isAdmin }

  const visibleItems = navItems.filter((item) => {
    if (item.show === 'always') return true
    return roleFlags[item.show]
  })

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-60 flex-col border-r border-warm-200 bg-white md:flex">
      <div className="flex h-16 items-center px-6">
        <span className="font-display text-display-sm text-brand-700">创享</span>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-brand px-3 py-2.5 text-body-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-brand-700 text-gold-400'
                  : 'text-warm-400 hover:bg-warm-50 hover:text-charcoal'
              }`
            }
          >
            <item.icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-warm-200 p-4">
        <div className="flex items-center gap-3">
          <img
            src={currentUser?.avatar || ''}
            alt={currentUser?.username || ''}
            className="h-9 w-9 rounded-full object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body-sm font-medium text-charcoal">
              {currentUser?.username || '未登录'}
            </p>
          </div>
          <button
            onClick={logout}
            className="rounded-brand p-1.5 text-warm-400 transition-colors hover:bg-warm-50 hover:text-coral"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
