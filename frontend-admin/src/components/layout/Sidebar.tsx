'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Briefcase,
  LayoutGrid,
  UserRound,
  MessageSquare,
  FileText,
  Bell,
  Settings,
  ChevronLeft,
  X
} from 'lucide-react'
import logo from '@/public/logo-talentcore.png'
import logomini from '@/public/favicon-talentcore.png'
import Image from 'next/image'
import { UserRole } from '@/src/features/users/types/user.types'
import { useAuth } from '@/src/providers/AuthProvider'
import { useNotifications } from '@/src/providers/NotificationProvider'
import { useSidebar } from '@/src/providers/SidebarProvider'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  badge?: number
  roles?: UserRole[]
}

const navItems: NavItem[] = [
  { label: 'Tổng quan', href: '/dashboard', icon: LayoutDashboard, roles: [UserRole.HR_ADMIN, UserRole.DEPARTMENT_MANAGER] },
  {
    label: 'Tin tuyển dụng',
    href: '/job-description',
    icon: Briefcase,
    roles: [UserRole.DEPARTMENT_MANAGER, UserRole.HR_ADMIN]
  },
  {
    label: 'Kanban Tuyển dụng',
    href: '/kanban',
    icon: LayoutGrid,
    roles: [UserRole.HR_ADMIN, UserRole.DEPARTMENT_MANAGER]
  },
  {
    label: 'Ứng viên',
    href: '/candidates',
    icon: UserRound,
    roles: [UserRole.HR_ADMIN, UserRole.DEPARTMENT_MANAGER]
  },
  {
    label: 'Phỏng vấn',
    href: '/interviews',
    icon: MessageSquare,
    roles: [UserRole.HR_ADMIN, UserRole.DEPARTMENT_MANAGER, UserRole.EMPLOYEE]
  },
  { label: 'Offer', href: '/offers', icon: FileText, roles: [UserRole.HR_ADMIN] },
  {
    label: 'Thông báo',
    href: '/notifications',
    icon: Bell,
    roles: [UserRole.HR_ADMIN, UserRole.DEPARTMENT_MANAGER, UserRole.EMPLOYEE]
  }
]

export default function Sidebar() {
  const { isCollapsed, toggle, isMobileOpen, closeMobile } = useSidebar()
  const pathname = usePathname()
  const { user } = useAuth()
  const { unreadCount } = useNotifications()

  useEffect(() => {
    closeMobile()
  }, [pathname, closeMobile])

  const filteredNavItems = navItems
    .filter((item) => {
      if (!item.roles || item.roles.length === 0) return true
      if (!user?.role) return false
      return item.roles.includes(user.role)
    })
    .map((item) => {
      if (item.href === '/notifications') {
        return {
          ...item,
          badge: unreadCount > 0 ? unreadCount : undefined
        }
      }
      return item
    })

  const renderSidebarCard = (mobileMode: boolean) => {
    const collapsed = mobileMode ? false : isCollapsed
    return (
      <div
        className={`tc-glass-sidebar flex flex-col h-full border border-white/90 rounded-3xl shadow-[0_18px_42px_-12px_rgba(11,31,58,0.13)] transition-all duration-300 ease-in-out ${
          mobileMode ? 'w-full' : collapsed ? 'w-16' : 'w-56'
        }`}
      >
        {/* Logo */}
        <div
          className={`flex items-center px-3.5 py-3.5 border-b border-[#dce8f5]/85 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <Image
            src={collapsed ? logomini : logo}
            alt="TalentCore"
            width={collapsed ? 32 : 140}
            className="object-contain h-auto transition-all"
          />
          {mobileMode && (
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Đóng thanh điều hướng"
              className="p-1.5 rounded-xl text-[#5b728a] hover:text-[#0b1f3a] hover:bg-white/80 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-2.5 py-4 overflow-y-auto overflow-x-hidden">
          <ul className="flex flex-col gap-1.5">
            {filteredNavItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
              const Icon = item.icon

              return (
                <li key={item.href}>
                  <div className="relative group">
                    <Link
                      href={item.href}
                      onClick={() => mobileMode && closeMobile()}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all duration-200 ${
                        collapsed ? 'justify-center px-2' : ''
                      } ${
                        isActive
                          ? 'tc-brand-gradient text-white font-bold shadow-[0_8px_20px_-4px_rgba(2,132,199,0.34)]'
                          : 'text-[#1e3a5f] hover:text-[#0052cc] hover:bg-[#eff8ff]/85 font-semibold'
                      }`}
                    >
                      <Icon
                        size={17}
                        className={`shrink-0 transition-colors ${isActive ? 'text-white' : 'text-[#0052cc]'}`}
                      />
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-[13px] tracking-[-0.01em] truncate">{item.label}</span>
                          {item.badge !== undefined && (
                            <span className="text-[10px] font-extrabold rounded-full px-1.5 py-0.5 leading-none bg-rose-500 text-white shadow-2xs">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </Link>

                    {/* Tooltip when collapsed */}
                    {collapsed && (
                      <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-xs font-semibold text-white bg-[#0b1f3a] shadow-md whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50">
                        {item.label}
                        {item.badge !== undefined && (
                          <span className="ml-1.5 text-[10px] font-bold rounded-full px-1 py-0.5 bg-rose-500 text-white">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Bottom: Settings + Collapse */}
        <div className="p-2.5 border-t border-[#dce8f5]/85 flex flex-col gap-1.5">
          {(user?.role === UserRole.HR_ADMIN || user?.role === UserRole.DEPARTMENT_MANAGER) && (
            <div className="relative group">
              <Link
                href="/settings"
                onClick={() => mobileMode && closeMobile()}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all duration-200 ${
                  collapsed ? 'justify-center px-2' : ''
                } ${
                  pathname.startsWith('/settings')
                    ? 'tc-brand-gradient text-white font-bold shadow-[0_8px_20px_-4px_rgba(2,132,199,0.34)]'
                    : 'text-[#1e3a5f] hover:text-[#0052cc] hover:bg-[#eff8ff]/85 font-semibold'
                }`}
              >
                <Settings
                  size={17}
                  className={`shrink-0 ${pathname.startsWith('/settings') ? 'text-white' : 'text-[#0052cc]'}`}
                />
                {!collapsed && <span className="text-[13px] tracking-[-0.01em] truncate">Cấu hình</span>}
              </Link>
              {collapsed && (
                <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-xs font-semibold text-white bg-[#0b1f3a] shadow-md whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50">
                  Cấu hình
                </div>
              )}
            </div>
          )}

          {/* Collapse toggle (Desktop only) */}
          {!mobileMode && (
            <button
              type="button"
              onClick={toggle}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 transition-all duration-150 text-[#5b728a] hover:text-[#0052cc] hover:bg-[#eff8ff]/85 font-semibold cursor-pointer w-full ${
                collapsed ? 'justify-center px-2' : ''
              }`}
            >
              <ChevronLeft
                size={16}
                className={`shrink-0 text-[#0052cc] transition-transform duration-300 ${
                  collapsed ? 'rotate-180' : ''
                }`}
              />
              {!collapsed && <span className="text-xs truncate">Thu gọn</span>}
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex sticky top-0 z-20 flex-col h-screen p-2 shrink-0">
        {renderSidebarCard(false)}
      </aside>

      {/* Mobile Glass Drawer + Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0b1f3a]/35 backdrop-blur-xs lg:hidden animate-in fade-in duration-200"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Điều hướng di động"
        className={`fixed inset-y-0 left-0 z-50 w-64 p-2 lg:hidden transition-transform duration-300 ease-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
      >
        {renderSidebarCard(true)}
      </aside>
    </>
  )
}
