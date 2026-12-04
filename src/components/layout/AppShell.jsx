import { Outlet } from 'react-router-dom'
import PersistenceNotice from '../../features/persistence/PersistenceNotice'
import PwaStatus from '../../features/pwa/PwaStatus'
import useDueReviewCount from '../../features/review/useDueReviewCount'
import BottomTabBar from './BottomTabBar'
import MobileTopBar from './MobileTopBar'
import Sidebar from './Sidebar'

export default function AppShell() {
  const dueReviewCount = useDueReviewCount()

  return (
    <div className="app-shell min-h-screen bg-paper text-ink">
      <a href="#main-content" className="skip-link">Lewati ke konten</a>
      <Sidebar dueReviewCount={dueReviewCount} />
      <MobileTopBar />
      <PwaStatus />
      <main id="main-content" className="app-main min-h-screen lg:ml-72">
        <PersistenceNotice />
        <Outlet />
      </main>
      <BottomTabBar dueReviewCount={dueReviewCount} />
    </div>
  )
}
