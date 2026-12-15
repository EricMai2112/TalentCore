'use client'

import { Menu } from 'lucide-react'
import NotificationDropdown from '@/src/components/layout/NotificationDropdown'
import WeatherWidget from '@/src/components/layout/WeatherWidget'
import TopbarGreeting from '@/src/components/layout/TopbarGreeting'
import UserDropdown from '@/src/components/layout/UserDropdown'
import TopbarReloadButton from '@/src/components/layout/TopbarReloadButton'
import { useSidebar } from '@/src/providers/SidebarProvider'

export default function Topbar() {
  const { toggleMobile } = useSidebar()

  return (
    <header className="flex items-center justify-between px-1 sm:px-2 py-2.5 sm:py-3 bg-transparent shrink-0 z-20 min-h-[60px]">
      {/* LEFT: Mobile Drawer Toggle + Weather Widget + Dynamic Greeting */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        <button
          type="button"
          onClick={toggleMobile}
          aria-label="Mở menu điều hướng"
          className="lg:hidden p-2.5 rounded-xl bg-white/65 hover:bg-white/90 text-[#0052cc] border border-white/85 backdrop-blur-md shadow-2xs transition-all cursor-pointer flex items-center justify-center shrink-0"
        >
          <Menu size={19} />
        </button>
        <WeatherWidget />
        <TopbarGreeting />
      </div>

      {/* RIGHT: Reload Button, Notifications & User Dropdown */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Reload button and last updated timestamp (left of notification) */}
        <TopbarReloadButton />

        {/* Real-time Notification Dropdown */}
        <NotificationDropdown />

        {/* Circle User Avatar Dropdown */}
        <UserDropdown />
      </div>
    </header>
  )
}
