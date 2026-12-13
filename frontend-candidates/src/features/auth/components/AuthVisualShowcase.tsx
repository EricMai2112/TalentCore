import Image from 'next/image'
import { CheckCircle2, Sparkles } from 'lucide-react'

export default function AuthVisualShowcase() {
  return (
    <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-[#eff8ff] via-[#f5faff] to-[#e0f2fe] border-l border-[#dce8f5] p-6 lg:p-8 flex-col justify-between relative overflow-hidden tc-pat-grid">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 bg-cyan-300/30 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 bg-blue-400/20 rounded-full blur-3xl" />

      {/* Main Illustration Frame */}
      <div className="relative z-10 w-full flex-1 min-h-[380px] rounded-[22px] overflow-hidden border border-[#c7e2fb] bg-white shadow-[0_20px_50px_rgba(2,132,199,0.12)]">
        <Image
          src="/images/auth/auth-career-showcase.jpg"
          alt="Hành trình sự nghiệp công nghệ tại TalentCore"
          fill
          sizes="(max-width: 768px) 0vw, 480px"
          className="object-cover"
          priority
        />

        {/* Top-left floating badge */}
        <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#c7e2fb] text-[11.5px] font-extrabold text-[#0052cc] shadow-sm">
          <Sparkles size={13} className="text-[#06b6d4]" />
          <span>AI Career Matching 98%</span>
        </div>

        {/* Bottom Glassmorphism Feature Overlay */}
        <div className="absolute inset-x-3.5 bottom-3.5 rounded-[18px] bg-white/92 backdrop-blur-md border border-[#cfe5fa] p-4 shadow-[0_14px_32px_rgba(11,31,58,0.12)] space-y-2 text-left">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284c7]">
            Trải nghiệm ứng viên số hóa
          </p>
          <div className="grid grid-cols-1 gap-1.5 text-xs font-semibold text-[#1e3a5f]">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-[#06b6d4] shrink-0" />
              <span>Bóc tách CV tự động bằng AI chỉ trong vài giây</span>
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-[#06b6d4] shrink-0" />
              <span>Theo dõi tiến trình, Lịch phỏng vấn &amp; Offer Realtime</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
