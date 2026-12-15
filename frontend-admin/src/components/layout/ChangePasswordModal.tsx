'use client'

import { useState } from 'react'
import { X, Lock, KeyRound, Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react'
import { authApi } from '@/src/features/auth/services/auth.api'
import { useToast } from '@/src/hooks/useToast'

interface ChangePasswordModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const { success, error } = useToast()

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  if (!isOpen) return null

  const resetForm = () => {
    setOldPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setLocalError(null)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError(null)

    if (!oldPassword) {
      setLocalError('Vui lòng nhập mật khẩu hiện tại')
      return
    }

    if (newPassword.length < 6) {
      setLocalError('Mật khẩu mới phải có ít nhất 6 ký tự')
      return
    }

    if (newPassword !== confirmPassword) {
      setLocalError('Mật khẩu xác nhận không khớp')
      return
    }

    if (oldPassword === newPassword) {
      setLocalError('Mật khẩu mới không được trùng với mật khẩu hiện tại')
      return
    }

    setIsSubmitting(true)
    try {
      await authApi.changePassword({
        oldPassword,
        newPassword,
        confirmPassword,
      })
      success('Đổi mật khẩu thành công')
      handleClose()
    } catch (err: any) {
      const msg = err?.message || 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu cũ.'
      setLocalError(msg)
      error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#0b1f3a]/35 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-modal rounded-3xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-[#dce8f5]/85 flex items-center justify-between bg-gradient-to-r from-[#eff8ff]/90 via-white/80 to-white/90">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl tc-brand-gradient text-white flex items-center justify-center shadow-xs">
              <KeyRound size={18} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0b1f3a] tracking-[-0.015em] leading-tight">Đổi mật khẩu</h3>
              <p className="text-xs text-[#5b728a] font-medium">Bảo vệ an toàn cho tài khoản của bạn</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-[#5b728a] hover:text-[#0b1f3a] p-1.5 rounded-xl hover:bg-[#eff8ff] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {localError && (
            <div className="p-3 rounded-xl bg-rose-50/90 border border-rose-200 text-xs font-semibold text-rose-700 animate-in fade-in">
              {localError}
            </div>
          )}

          {/* Mật khẩu hiện tại */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a5f] mb-1.5">
              Mật khẩu hiện tại <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-3.5 z-10 text-[#0284c7] pointer-events-none" />
              <input
                type={showOld ? 'text' : 'password'}
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Nhập mật khẩu hiện tại..."
                className="w-full pl-11 pr-11 py-2.5 rounded-xl bg-white/80 border border-[#dce8f5] text-sm text-[#0b1f3a] placeholder-[#5b728a]/65 focus:outline-hidden focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/15 transition-all font-medium"
              />
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="absolute right-3 z-10 text-[#5b728a] hover:text-[#0052cc] transition-colors cursor-pointer p-1 rounded-lg hover:bg-[#eff8ff]"
              >
                {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Mật khẩu mới */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a5f] mb-1.5">
              Mật khẩu mới <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-3.5 z-10 text-[#0284c7] pointer-events-none" />
              <input
                type={showNew ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự..."
                className="w-full pl-11 pr-11 py-2.5 rounded-xl bg-white/80 border border-[#dce8f5] text-sm text-[#0b1f3a] placeholder-[#5b728a]/65 focus:outline-hidden focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/15 transition-all font-medium"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 z-10 text-[#5b728a] hover:text-[#0052cc] transition-colors cursor-pointer p-1 rounded-lg hover:bg-[#eff8ff]"
              >
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Xác nhận mật khẩu mới */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a5f] mb-1.5">
              Xác nhận mật khẩu mới <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-3.5 z-10 text-[#0284c7] pointer-events-none" />
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới..."
                className="w-full pl-11 pr-11 py-2.5 rounded-xl bg-white/80 border border-[#dce8f5] text-sm text-[#0b1f3a] placeholder-[#5b728a]/65 focus:outline-hidden focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/15 transition-all font-medium"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 z-10 text-[#5b728a] hover:text-[#0052cc] transition-colors cursor-pointer p-1 rounded-lg hover:bg-[#eff8ff]"
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#dce8f5]/80 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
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
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} />
                  <span>Cập nhật mật khẩu</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
