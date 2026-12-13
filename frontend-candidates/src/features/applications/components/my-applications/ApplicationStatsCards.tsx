'use client'

import { Send, Clock, Calendar, FileText } from 'lucide-react'
import { ApplicationStats } from '../../types/application.types'

interface ApplicationStatsCardsProps {
  stats: ApplicationStats
}

export function ApplicationStatsCards({ stats }: ApplicationStatsCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4 sm:gap-5">
      {/* Card 1: Total Applied */}
      <div className="relative overflow-hidden bg-white border border-[#dce8f5] rounded-[22px] p-4 sm:p-5 shadow-[0_14px_34px_rgba(11,31,58,0.05)] hover:border-[#93c5fd] hover:-translate-y-0.5 transition-all duration-200 group">
        <div className="absolute top-0 left-0 right-0 h-1.5 tc-brand-gradient" />
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-[13px] font-bold text-[#3b526b]">Đã ứng tuyển</span>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#eff8ff] border border-[#c7e2fb] text-[#0052cc] flex items-center justify-center group-hover:scale-105 transition-transform">
            <Send size={17} />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a] tracking-tight tabular-nums">
            {stats.totalApplied}
          </span>
          <span className="text-[10.5px] font-extrabold text-[#0052cc] bg-[#eff8ff] px-2.5 py-0.5 rounded-full border border-[#c7e2fb] whitespace-nowrap">
            Tổng hồ sơ
          </span>
        </div>
      </div>

      {/* Card 2: Processing */}
      <div className="relative overflow-hidden bg-white border border-[#dce8f5] rounded-[22px] p-4 sm:p-5 shadow-[0_14px_34px_rgba(11,31,58,0.05)] hover:border-amber-300 hover:-translate-y-0.5 transition-all duration-200 group">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 to-orange-400" />
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-[13px] font-bold text-[#3b526b]">Đang xử lý</span>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Clock size={17} />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a] tracking-tight tabular-nums">
            {stats.processingCount}
          </span>
          <span className="text-[10.5px] font-extrabold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200/80 whitespace-nowrap">
            Đang xét duyệt
          </span>
        </div>
      </div>

      {/* Card 3: Interviews */}
      <div className="relative overflow-hidden bg-white border border-[#dce8f5] rounded-[22px] p-4 sm:p-5 shadow-[0_14px_34px_rgba(11,31,58,0.05)] hover:border-cyan-300 hover:-translate-y-0.5 transition-all duration-200 group">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0284c7] to-[#06b6d4]" />
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-[13px] font-bold text-[#3b526b]">Phỏng vấn</span>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-cyan-50 border border-cyan-200/80 text-[#0284c7] flex items-center justify-center group-hover:scale-105 transition-transform">
            <Calendar size={17} />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a] tracking-tight tabular-nums">
            {stats.interviewCount}
          </span>
          <span className="text-[10.5px] font-extrabold text-[#0284c7] bg-cyan-50 px-2.5 py-0.5 rounded-full border border-cyan-200/80 whitespace-nowrap">
            Lịch hẹn
          </span>
        </div>
      </div>

      {/* Card 4: Offer */}
      <div className="relative overflow-hidden bg-white border border-[#dce8f5] rounded-[22px] p-4 sm:p-5 shadow-[0_14px_34px_rgba(11,31,58,0.05)] hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-200 group">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 to-teal-500" />
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-[13px] font-bold text-[#3b526b]">Offer</span>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <FileText size={17} />
          </div>
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1f3a] tracking-tight tabular-nums">
            {stats.offerCount}
          </span>
          <span className="text-[10.5px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/80 whitespace-nowrap">
            Thư mời
          </span>
        </div>
      </div>
    </div>
  )
}
