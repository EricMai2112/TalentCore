'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, AlertTriangle, CheckCircle2, RefreshCw, Loader2 } from 'lucide-react'
import { useAuth } from '@/src/providers/AuthProvider'
import { authApi } from '../service/auth.api'
import AuthVisualShowcase from './AuthVisualShowcase'

export default function CandidateLoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setUser } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resendMessage, setResendMessage] = useState<string | null>(null)
  const [isResending, setIsResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  const needsEmailVerification = Boolean(
    error && error.toLowerCase().includes('chưa được xác thực email')
  )

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  const handleResendVerification = async () => {
    if (!email.trim() || resendCooldown > 0 || isResending) return
    setIsResending(true)
    setResendMessage(null)
    try {
      const res = await authApi.resendVerificationEmail({ email: email.trim() })
      setResendMessage(res.message || 'Đã gửi lại liên kết xác thực đến email của bạn.')
      setResendCooldown(60)
    } catch (err: any) {
      setError(err?.message || 'Không thể gửi lại email xác thực.')
    } finally {
      setIsResending(false)
    }
  }

  useEffect(() => {
    const errorParam = searchParams.get('error')
    if (errorParam) {
      setError(decodeURIComponent(errorParam))
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setResendMessage(null)

    try {
      const res = await authApi.login({ email, password })
      setUser(res.user)
      router.push('/jobs')
    } catch (err: any) {
      setError(err.message || 'Email hoặc mật khẩu không chính xác')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[1040px] mx-auto py-2 sm:py-6">
      <div className="w-full bg-white rounded-[28px] border border-[#dce8f5] shadow-[0_26px_65px_-12px_rgba(11,31,58,0.1)] overflow-hidden flex flex-col md:flex-row min-h-[560px]">
        {/* Cột trái: Form Đăng nhập */}
        <div className="w-full md:w-1/2 p-7 sm:p-11 lg:p-12 flex flex-col justify-between bg-white">
          <div>
            {/* Header Eyebrow + Title */}
            <div className="text-left mb-7">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#eff8ff] border border-[#c7e2fb] text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#0052cc]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4] animate-pulse" />
                CỔNG ỨNG VIÊN TALENTCORE
              </span>
              <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-[-0.025em] text-[#0b1f3a] mt-3">
                Chào mừng trở lại
              </h1>
              <p className="text-sm font-medium text-[#3b526b] mt-1">
                Đăng nhập để quản lý hồ sơ, lịch phỏng vấn và thư mời nhận việc
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {resendMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3.5 rounded-xl text-xs flex items-center gap-2.5 animate-in fade-in">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span className="font-semibold">{resendMessage}</span>
                </div>
              )}

              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3.5 rounded-xl text-xs space-y-2.5 animate-in fade-in">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle size={16} className="shrink-0" />
                    <span className="font-medium">{error}</span>
                  </div>
                  {needsEmailVerification && email.trim() && (
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || isResending}
                      onClick={handleResendVerification}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100/60 font-bold text-xs transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {isResending ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <RefreshCw size={13} />
                      )}
                      <span>
                        {resendCooldown > 0
                          ? `Gửi lại email xác thực (${resendCooldown}s)`
                          : 'Gửi lại email xác thực'}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#1e3a5f]">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="candidate@example.com"
                  className="w-full h-[46px] px-4 bg-white border border-[#c7dcf0] rounded-xl text-sm text-[#0b1f3a] placeholder-[#5b728a] focus:outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-cyan-500/12 transition-all font-medium"
                />
              </div>

              {/* Mật khẩu */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#1e3a5f]">Mật khẩu</label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-[#0052cc] hover:text-[#0284c7] hover:underline"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-[46px] px-4 bg-white border border-[#c7dcf0] rounded-xl text-sm text-[#0b1f3a] placeholder-[#5b728a] focus:outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-cyan-500/12 transition-all pr-11 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Nút Đăng nhập */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-[48px] tc-btn-primary text-white text-sm font-extrabold rounded-xl disabled:opacity-50 cursor-pointer mt-2"
              >
                {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-slate-400 font-semibold">hoặc</span>
              </div>
            </div>

            {/* Nút Tiếp tục với Google */}
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/auth/google?state=candidates`}
              className="w-full h-[46px] px-4 bg-[#f8fbff] hover:bg-[#eff8ff] border border-[#c7dcf0] hover:border-[#93c5fd] rounded-xl text-sm font-bold text-[#1e3a5f] flex items-center justify-center gap-3 transition-all cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Tiếp tục với Google</span>
            </a>

            {/* Link Đăng ký */}
            <div className="mt-8 text-center text-sm text-slate-500">
              Chưa có tài khoản?{' '}
              <Link href="/register" className="text-blue-600 font-bold hover:underline ml-1">
                Đăng ký ngay
              </Link>
            </div>
          </div>

          {/* Footer Policy */}
          <div className="mt-8 text-center text-xs text-slate-500 leading-relaxed">
            Bằng việc tiếp tục, bạn đồng ý với{' '}
            <Link href="/terms" className="font-semibold text-slate-700 underline hover:text-[#0052cc] transition-colors">
              Điều khoản sử dụng
            </Link>{' '}
            và{' '}
            <Link href="/privacy" className="font-semibold text-slate-700 underline hover:text-[#0052cc] transition-colors">
              Chính sách bảo mật
            </Link>{' '}
            của TalentCore.
          </div>
        </div>

        {/* Cột phải: Minh họa Light-First đồng bộ Trang chủ */}
        <AuthVisualShowcase />
      </div>
    </div>
  )
}
