'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, CheckCircle2, ArrowLeft, Mail, Send } from 'lucide-react'
import { authApi } from '../service/auth.api'
import AuthVisualShowcase from './AuthVisualShowcase'

export default function CandidateForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [sentEmail, setSentEmail] = useState<string>('')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      setError('Vui lòng nhập địa chỉ email của bạn.')
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)

    try {
      const res = await authApi.forgotPassword({ email: email.trim() })
      setSentEmail(email.trim())
      setSuccessMessage(
        res.message ||
          'Liên kết đặt lại mật khẩu đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư để tiến hành đổi mật khẩu.'
      )
      setCooldown(60)
    } catch (err: any) {
      setError(err?.message || 'Không thể gửi yêu cầu đặt lại mật khẩu. Vui lòng thử lại.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[1040px] mx-auto py-2 sm:py-6">
      <div className="w-full bg-white rounded-[28px] border border-[#dce8f5] shadow-[0_26px_65px_-12px_rgba(11,31,58,0.1)] overflow-hidden flex flex-col md:flex-row min-h-[540px]">
        <div className="w-full md:w-1/2 p-7 sm:p-11 lg:p-12 flex flex-col justify-between bg-white">
          <div>
            <div className="text-left mb-7">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#eff8ff] border border-[#c7e2fb] text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#0052cc]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4] animate-pulse" />
                KHÔI PHỤC TÀI KHOẢN
              </span>
              <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-[-0.025em] text-[#0b1f3a] mt-3">
                Quên mật khẩu?
              </h1>
              <p className="text-sm font-medium text-[#3b526b] mt-1 leading-relaxed">
                Nhập email tài khoản ứng viên của bạn để nhận liên kết đặt lại mật khẩu mới
              </p>
            </div>

            {error && (
              <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-600 p-3.5 rounded-xl text-xs flex items-center gap-2.5 animate-in fade-in">
                <AlertTriangle size={16} className="shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs space-y-2 animate-in fade-in">
                <div className="flex items-center gap-2 font-bold text-emerald-700">
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
                  <span>Đã gửi email khôi phục thành công!</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Chúng tôi đã gửi một email xác thực đến <strong>{sentEmail}</strong>.
                </p>
              </div>
            )}

            <form onSubmit={handleSendRequest} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Email tài khoản</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="candidate@example.com"
                    className="w-full h-[46px] pl-10 pr-4 bg-white border border-[#c7dcf0] rounded-xl text-sm text-[#0b1f3a] placeholder-[#5b728a] focus:outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-cyan-500/12 transition-all font-medium"
                  />
                  <Mail
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || cooldown > 0}
                className="w-full h-[48px] tc-btn-primary text-white text-sm font-extrabold rounded-xl disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  'Đang gửi email...'
                ) : cooldown > 0 ? (
                  `Gửi lại sau (${cooldown}s)`
                ) : (
                  <>
                    <Send size={16} />
                    Gửi liên kết đặt lại mật khẩu
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft size={14} />
                Quay lại trang Đăng nhập
              </Link>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-slate-400 leading-relaxed">
            Hỗ trợ tài khoản: vui lòng liên hệ{' '}
            <a href="mailto:support@talentcore.vn" className="underline hover:text-slate-600">
              support@talentcore.vn
            </a>
          </div>
        </div>

        <AuthVisualShowcase />
      </div>
    </div>
  )
}
