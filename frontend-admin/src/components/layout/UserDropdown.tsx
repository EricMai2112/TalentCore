'use client'

import { useState } from 'react'
import { ChevronDown, LogOut, User, KeyRound } from 'lucide-react'
import { useAuth } from '@/src/providers/AuthProvider'
import { USER_ROLE_LABEL } from '@/src/features/users/types/user.types'
import UserProfileModal from './UserProfileModal'
import ChangePasswordModal from './ChangePasswordModal'
import { CustomAvatar } from '@/src/components/common'

export default function UserDropdown() {
  const { user, logout } = useAuth()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)

  const roleName = user?.role ? USER_ROLE_LABEL[user.role] : 'Người dùng'

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-2xl transition-all cursor-pointer border shadow-2xs ${
          isDropdownOpen
            ? 'bg-white/95 text-[#0b1f3a] border-[#0284c7] ring-4 ring-sky-500/15 shadow-sm'
            : 'bg-white/60 hover:bg-white/85 backdrop-blur-md border-white/75 text-[#0b1f3a]'
        }`}
      >
        <CustomAvatar
          name={user?.name || 'Administrator'}
          src={user?.avatar}
          size="sm"
          className="rounded-xl ring-2 ring-[#0284c7]/20"
        />
        <div className="hidden md:flex flex-col text-left min-w-0 pr-0.5">
          <span className="text-xs font-bold text-[#0b1f3a] truncate leading-tight max-w-[120px]">
            {user?.name || 'Administrator'}
          </span>
          <span className="text-[10px] font-semibold text-[#0284c7] truncate leading-tight">
            {roleName}
          </span>
        </div>
        <ChevronDown
          size={14}
          className={`text-[#5b728a] shrink-0 transition-transform duration-200 ${
            isDropdownOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Redesigned User Dropdown Menu */}
      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white/92 backdrop-blur-2xl border border-white/85 rounded-2xl shadow-xl shadow-[#0284c7]/10 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* User Profile Card Header */}
          <div className="px-3 py-2.5 bg-white/70 rounded-xl mb-1 border border-[#dce8f5]/70 shadow-2xs">
            <div className="flex items-center gap-2 mb-1">
              <CustomAvatar
                name={user?.name || 'Administrator'}
                src={user?.avatar}
                size="xs"
                rounded="rounded-full"
              />
              <p className="text-xs font-bold text-[#0b1f3a] truncate">
                {user?.name || 'Administrator'}
              </p>
            </div>
            <p className="text-[10px] font-medium text-[#5b728a] truncate">{user?.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 bg-[#0052cc]/10 text-[#0052cc] text-[10px] font-extrabold rounded-full border border-[#0052cc]/20">
              {roleName}
            </span>
          </div>

          {/* Menu Actions */}
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setIsDropdownOpen(false)
                setIsProfileModalOpen(true)
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-sky-50/80 rounded-xl transition-colors cursor-pointer"
            >
              <User size={14} className="text-[#0052cc]" />
              <span>Hồ sơ cá nhân</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsDropdownOpen(false)
                setIsPasswordModalOpen(true)
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#1e3a5f] hover:bg-sky-50/80 rounded-xl transition-colors cursor-pointer"
            >
              <KeyRound size={14} className="text-[#0284c7]" />
              <span>Đổi mật khẩu</span>
            </button>

            <div className="my-1 border-t border-slate-100" />

            <button
              type="button"
              onClick={() => {
                setIsDropdownOpen(false)
                logout()
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50/80 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut size={14} />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      )}

      {/* Profile & Change Password Modals */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </div>
  )
}
