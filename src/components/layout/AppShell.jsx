import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import PersistenceNotice from '../../features/persistence/PersistenceNotice'
import PwaStatus from '../../features/pwa/PwaStatus'
import useDueReviewCount from '../../features/review/useDueReviewCount'
import BottomTabBar from './BottomTabBar'
import { FocusModeContext } from './focusModeContext'
import MobileTopBar from './MobileTopBar'
import Sidebar from './Sidebar'

export default function AppShell() {
  const dueReviewCount = useDueReviewCount()
  const [isFocusMode, setFocusMode] = useState(false)

  return (
    <FocusModeContext.Provider value={setFocusMode}>
      <div className="app-shell min-h-screen bg-paper text-ink" data-focus={isFocusMode ? 'true' : undefined}>
        <a href="#main-content" className="skip-link">Lewati ke konten</a>
        <Sidebar dueReviewCount={dueReviewCount} />
        <MobileTopBar />
        <PwaStatus />
        <main id="main-content" className="app-main min-h-screen">
          <PersistenceNotice />
          <Outlet />
        </main>
        <BottomTabBar dueReviewCount={dueReviewCount} />
      </div>
    </FocusModeContext.Provider>
  )
}
