import Sidebar from '@/src/components/layout/Sidebar'
import Topbar from '@/src/components/layout/Topbar'
import { NotificationProvider } from '@/src/providers/NotificationProvider'
import { SidebarProvider } from '@/src/providers/SidebarProvider'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <NotificationProvider>
      <SidebarProvider>
        <div className="tc-glass-canvas flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex flex-col flex-1 min-w-0 px-2.5 pb-2.5 lg:pl-0 lg:pr-2.5 overflow-hidden">
            <Topbar />
            <main className="tc-glass-main flex-1 overflow-y-auto p-3.5 sm:p-4 backdrop-blur-xl border border-white/85 rounded-3xl shadow-[0_20px_50px_-14px_rgba(11,31,58,0.11)] transition-all">
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </NotificationProvider>
  )
}
