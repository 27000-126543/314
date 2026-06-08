import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-ivory">
      <Sidebar />
      <main className="min-h-screen pb-20 md:pb-0 md:pl-60">
        <Outlet />
      </main>
      <MobileNav />
    </div>
  )
}
