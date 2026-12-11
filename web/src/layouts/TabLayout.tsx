import { Outlet } from 'react-router'
import BottomNav from '../components/BottomNav'

/**
 * The four top-level tabs: screen content plus the main navigation. On phones and tablets the
 * navigation is a fixed bar at the bottom; on desktops it becomes a side bar (see index.css).
 */
export default function TabLayout() {
  return (
    <div className="tab-layout">
      <main className="screen screen--tabbed">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
