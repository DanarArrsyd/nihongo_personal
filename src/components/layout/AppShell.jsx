import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import PersistenceNotice from '../../features/persistence/PersistenceNotice'
import CourseProvider from '../../features/course/CourseProvider'
import OnboardingProvider from '../../features/onboarding/OnboardingProvider'
import PreferencesProvider from '../../features/preferences/PreferencesProvider'
import HintsProvider from '../../features/hints/HintsProvider'
import PwaStatus from '../../features/pwa/PwaStatus'
import useDueReviewCount from '../../features/review/useDueReviewCount'
import BottomTabBar from './BottomTabBar'
import { FocusModeContext } from './focusModeContext'
import MobileTopBar from './MobileTopBar'
import Sidebar from './Sidebar'
import useSidebarMode from './useSidebarMode'

export default function AppShell() {
  const dueReviewCount = useDueReviewCount()
  const [isFocusMode, setFocusMode] = useState(false)
  const sidebar = useSidebarMode({ shortcutEnabled: !isFocusMode })

  return (
    <FocusModeContext.Provider value={setFocusMode}>
      <PreferencesProvider>
      <HintsProvider>
      <OnboardingProvider suppressed={isFocusMode}>
      <CourseProvider>
      <div className="app-shell min-h-screen bg-paper text-ink" data-focus={isFocusMode ? 'true' : undefined} data-sidebar={sidebar.mode}>
        <a href="#main-content" className="skip-link">Lewati ke konten</a>
        <Sidebar dueReviewCount={dueReviewCount} mode={sidebar.mode} onToggle={sidebar.toggle} />
        <MobileTopBar />
        <PwaStatus />
        <main id="main-content" className="app-main min-h-screen">
          <PersistenceNotice />
          <Outlet />
        </main>
        <BottomTabBar dueReviewCount={dueReviewCount} />
      </div>
      </CourseProvider>
      </OnboardingProvider>
      </HintsProvider>
      </PreferencesProvider>
    </FocusModeContext.Provider>
  )
}
