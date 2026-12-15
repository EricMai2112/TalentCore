'use client'

import { useState } from 'react'
import { X, User, Phone, Mail, Building2, ShieldCheck, Loader2, Save } from 'lucide-react'
import { useAuth } from '@/src/providers/AuthProvider'
import { authApi } from '@/src/features/auth/services/auth.api'
import { useToast } from '@/src/hooks/useToast'
import { USER_ROLE_LABEL } from '@/src/features/users/types/user.types'
import { CustomAvatar } from '@/src/components/common'

interface UserProfileModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  const { user, setUser } = useAuth()
  const { success, error } = useToast()

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen || !user) return null

  const roleName = user?.role ? USER_ROLE_LABEL[user.role] : 'Người dùng'
  const deptName =
    typeof user?.departmentId === 'object' && user?.departmentId
      ? user.departmentId.name
      : 'Chưa phân bổ'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      error('Họ và tên không được để trống')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await authApi.updateProfile({
        name: name.trim(),
        phone: phone.trim(),
      })
      if (res?.user) {
        setUser(res.user)
      }
      success('Cập nhật thông tin cá nhân thành công')
      onClose()
    } catch (err: any) {
      error(err?.message || 'Có lỗi xảy ra khi cập nhật thông tin')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0b1f3a]/35 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-modal rounded-3xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-[#dce8f5]/85 flex items-center justify-between bg-gradient-to-r from-[#eff8ff]/90 via-white/80 to-white/90">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl tc-brand-gradient text-white flex items-center justify-center shadow-xs">
              <User size={18} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0b1f3a] tracking-[-0.015em] leading-tight">Hồ sơ cá nhân</h3>
              <p className="text-xs text-[#5b728a] font-medium">Xem và chỉnh sửa thông tin tài khoản</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#5b728a] hover:text-[#0b1f3a] p-1.5 rounded-xl hover:bg-[#eff8ff] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Top User Overview Card */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#eff8ff]/70 border border-[#dce8f5]">
            <CustomAvatar
              name={user.name}
              src={user.avatar}
              size="xl"
              rounded="rounded-2xl"
              className="ring-2 ring-[#0284c7]/25"
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-base font-extrabold text-[#0b1f3a] truncate leading-tight">
                {user.name}
              </h4>
              <p className="text-xs text-[#5b728a] truncate mt-0.5">{user.email}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#eff8ff] text-[#0052cc] border border-[#c3daf2]">
                  <ShieldCheck size={12} />
                  <span>{roleName}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/80 text-[#3b526b] border border-[#dce8f5]">
                  <Building2 size={12} />
                  <span>{deptName}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1e3a5f] mb-1.5">
                Họ và tên <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <User size={16} className="absolute left-3.5 z-10 text-[#0284c7] pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nhập họ và tên..."
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white/80 border border-[#dce8f5] text-sm text-[#0b1f3a] placeholder-[#5b728a]/65 focus:outline-hidden focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/15 transition-all font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1e3a5f] mb-1.5">
                Email đăng nhập <span className="text-[#5b728a] font-normal">(Cố định)</span>
              </label>
              <div className="relative flex items-center">
                <Mail size={16} className="absolute left-3.5 z-10 text-[#5b728a] pointer-events-none" />
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[#dce8f5] bg-[#f2f7fc] text-sm text-[#5b728a] font-medium cursor-not-allowed select-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1e3a5f] mb-1.5">
                Số điện thoại liên hệ
              </label>
              <div className="relative flex items-center">
                <Phone size={16} className="absolute left-3.5 z-10 text-[#0284c7] pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ví dụ: 0912345678"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white/80 border border-[#dce8f5] text-sm text-[#0b1f3a] placeholder-[#5b728a]/65 focus:outline-hidden focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/15 transition-all font-medium"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#dce8f5]/80 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-xs font-bold text-[#3b526b] hover:text-[#0b1f3a] bg-white/75 hover:bg-white border border-[#dce8f5] rounded-xl transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="tc-btn-primary px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Save size={14} />
                  <span>Lưu thay đổi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
