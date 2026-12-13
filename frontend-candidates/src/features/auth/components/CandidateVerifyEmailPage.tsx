'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AlertTriangle, CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react'
import { authApi } from '../service/auth.api'

type VerifyState = 'verifying' | 'success' | 'error'

export default function CandidateVerifyEmailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') || ''

  const [state, setState] = useState<VerifyState>(token ? 'verifying' : 'error')
  const [message, setMessage] = useState<string>(
    token
      ? 'Đang xác thực địa chỉ email của bạn...'
      : 'Liên kết xác thực không hợp lệ hoặc thiếu mã xác thực.'
  )
  const [verifiedEmail, setVerifiedEmail] = useState<string>('')
  const [resendEmail, setResendEmail] = useState<string>('')
  const [resendStatus, setResendStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [isResending, setIsResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const hasVerifiedRef = useRef(false)

  useEffect(() => {
    if (!token || hasVerifiedRef.current) return
    hasVerifiedRef.current = true

    const runVerify = async () => {
      try {
        const res = await authApi.verifyEmail({ token })
        setState('success')
        setMessage(res.message || 'Xác thực email thành công! Bạn có thể đăng nhập ngay bây giờ.')
        if (res.email) setVerifiedEmail(res.email)
      } catch (err: unknown) {
        setState('error')
        setMessage(
          err instanceof Error
            ? err.message
            : 'Liên kết xác thực đã hết hạn hoặc không hợp lệ.'
        )
      }
    }

    runVerify()
  }, [token])

  useEffect(() => {
    if (state !== 'success') return
    const timer = setTimeout(() => {
      router.push('/login')
    }, 3000)
    return () => clearTimeout(timer)
  }, [state, router])

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resendEmail.trim() || resendCooldown > 0 || isResending) return
    setIsResending(true)
    setResendStatus(null)
    try {
      const res = await authApi.resendVerificationEmail({ email: resendEmail.trim() })
      setResendStatus({
        type: 'success',
        text: res.message || 'Đã gửi lại liên kết xác thực đến email của bạn.'
      })
      setResendCooldown(60)
    } catch (err: unknown) {
      setResendStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Không thể gửi lại email xác thực.'
      })
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="w-full max-w-lg mx-auto py-8 px-4">
      <div className="w-full bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-200/60 p-8 sm:p-10 space-y-6 text-center">
        {/* Brand */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-blue-500/20">
              TC
            </span>
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Talent<span className="text-blue-600">Core</span>
            </span>
          </Link>
        </div>

        {/* Status Display */}
        {state === 'verifying' && (
          <div className="py-6 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <Loader2 size={28} className="animate-spin" />
            </div>
            <div className="space-y-1">
              <h1 className="text-lg font-bold text-slate-900">Đang xác thực email...</h1>
              <p className="text-sm text-slate-500">{message}</p>
            </div>
          </div>
        )}

        {state === 'success' && (
          <div className="py-4 space-y-5 animate-in fade-in">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
              <MailCheck size={28} />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-extrabold text-slate-900">
                Xác thực email thành công!
              </h1>
              {verifiedEmail && (
                <p className="text-xs font-bold text-blue-600">{verifiedEmail}</p>
              )}
              <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
              <p className="text-xs text-slate-400">
                Hệ thống sẽ tự động chuyển sang trang đăng nhập sau 3 giây...
              </p>
            </div>

            <Link
              href="/login"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-blue-500/25 inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={16} />
              <span>Đăng nhập ngay</span>
            </Link>
          </div>
        )}

        {state === 'error' && (
          <div className="py-2 space-y-5 animate-in fade-in">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto">
              <AlertTriangle size={28} />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-extrabold text-slate-900">
                Xác thực email thất bại
              </h1>
              <p className="text-sm text-rose-600 font-medium leading-relaxed">{message}</p>
            </div>

            {/* Resend Verification Form */}
            <form
              onSubmit={handleResend}
              className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 text-left"
            >
              <label className="block text-xs font-bold text-slate-700">
                Nhập email đã đăng ký để nhận liên kết xác thực mới
              </label>
              <input
                type="email"
                required
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                placeholder="candidate@gmail.com"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />

              {resendStatus && (
                <div
                  className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    resendStatus.type === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-600 border border-rose-200'
                  }`}
                >
                  {resendStatus.type === 'success' ? (
                    <CheckCircle2 size={14} className="shrink-0" />
                  ) : (
                    <AlertTriangle size={14} className="shrink-0" />
                  )}
                  <span>{resendStatus.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={resendCooldown > 0 || isResending}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isResending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <RefreshCw size={14} />
                )}
                <span>
                  {resendCooldown > 0
                    ? `Gửi lại email xác thực (${resendCooldown}s)`
                    : 'Gửi lại email xác thực'}
                </span>
              </button>
            </form>

            <div className="pt-1">
              <Link
                href="/login"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Quay lại trang Đăng nhập
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
