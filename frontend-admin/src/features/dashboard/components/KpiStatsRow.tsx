'use client'

import React from 'react'
import { Target, Briefcase, Zap, CheckCircle2 } from 'lucide-react'
import { OverviewKpis } from '../types/dashboard.types'

interface KpiCardProps {
  icon: React.ReactNode
  iconBg: string
  blobGradient: string
  label: string
  value: string | number
  unit: string
  badgeText: string
  badgeColor: string
  tooltip?: string
}

function KpiCard({
  icon,
  iconBg,
  blobGradient,
  label,
  value,
  unit,
  badgeText,
  badgeColor,
  tooltip
}: KpiCardProps) {
  return (
    <div
      title={tooltip}
      className="glass-kpi-card relative rounded-2xl p-2.5 px-3 hover:bg-white/82 hover:border-[#93c5fd]
                 overflow-hidden flex items-center gap-2.5 h-[70px] group min-w-0"
    >
      {/* Ambient Accent background */}
      <div
        className={`absolute -bottom-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br ${blobGradient} blur-lg pointer-events-none`}
      />

      {/* Left: Icon Badge */}
      <div
        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs ${iconBg}`}
      >
        {icon}
      </div>

      {/* Right: Label + Value & Badge */}
      <div className="relative z-10 flex-1 min-w-0">
        <span className="text-[10px] font-extrabold tracking-[0.06em] text-[#5b728a] uppercase block truncate leading-tight">
          {label}
        </span>
        <div className="flex items-baseline justify-between gap-1 mt-1">
          <div className="flex items-baseline gap-1 min-w-0">
            <span className="text-lg font-extrabold text-[#0b1f3a] tracking-[-0.02em] tabular-nums leading-none whitespace-nowrap">
              {value}
            </span>
            {unit && (
              <span className="text-[10px] font-semibold text-[#5b728a] leading-none whitespace-nowrap">
                {unit}
              </span>
            )}
          </div>
          {badgeText ? (
            <span
              className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 leading-none whitespace-nowrap ${badgeColor}`}
            >
              {badgeText}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}

interface Props {
  kpis: OverviewKpis
}

export default function KpiStatsRow({ kpis }: Props) {
  const { headcountPlan, jobs, timeToHire, offers } = kpis

  const cards: KpiCardProps[] = [
    {
      icon: <Target size={16} className="stroke-[2.2]" />,
      iconBg: 'bg-[#eff8ff] text-[#0052cc] border-[#c3daf2]',
      blobGradient: 'from-[#0052cc]/15 via-[#0284c7]/10 to-transparent',
      label: 'CHỈ TIÊU TUYỂN DỤNG',
      value: `${headcountPlan?.hired || 0}/${headcountPlan?.target || 0}`,
      unit: 'người',
      badgeText: `${headcountPlan?.percentage || 0}% đạt`,
      badgeColor: 'bg-[#eff8ff] text-[#0052cc] border-[#c3daf2]',
      tooltip: `Đã tuyển được ${headcountPlan?.hired || 0} trên tổng chỉ tiêu ${headcountPlan?.target || 0} nhân sự`
    },
    {
      icon: <Briefcase size={16} className="stroke-[2.2]" />,
      iconBg: 'bg-[#e0f2fe] text-[#0284c7] border-[#bae6fd]',
      blobGradient: 'from-[#0284c7]/15 via-[#06b6d4]/10 to-transparent',
      label: 'VỊ TRÍ ĐANG MỞ',
      value: jobs?.active || 0,
      unit: 'vị trí',
      badgeText: `+${jobs?.newCount ?? 0} / 30 ngày`,
      badgeColor: 'bg-[#eff8ff] text-[#0284c7] border-[#bae6fd]',
      tooltip: `Có ${jobs?.active || 0} vị trí đang mở nhận hồ sơ (+${jobs?.newCount ?? 0} vị trí tạo mới trong 30 ngày qua trên tổng số ${jobs?.total || 0} tin tuyển dụng)`
    },
    {
      icon: <Zap size={16} className="stroke-[2.2]" />,
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200/80',
      blobGradient: 'from-amber-500/15 via-orange-400/10 to-transparent',
      label: 'TỐC ĐỘ TUYỂN DỤNG',
      value: timeToHire?.isEmpty || timeToHire?.avgDays === null ? '—' : timeToHire.avgDays,
      unit: timeToHire?.isEmpty ? '' : 'ngày',
      badgeText: 'SLA ≤ 25 ngày',
      badgeColor:
        timeToHire?.avgDays && timeToHire.avgDays > 25
          ? 'bg-rose-50 text-rose-700 border-rose-200'
          : 'bg-amber-50 text-amber-700 border-amber-200/80',
      tooltip:
        'Thời gian trung bình từ lúc ứng viên nộp đơn đến khi chấp nhận Offer (Mục tiêu chuẩn ≤ 25 ngày)'
    },
    {
      icon: <CheckCircle2 size={16} className="stroke-[2.2]" />,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
      blobGradient: 'from-emerald-500/15 via-teal-400/10 to-transparent',
      label: 'TỶ LỆ NHẬN VIỆC',
      value: `${offers?.acceptanceRate || 0}%`,
      unit: 'đồng ý',
      badgeText: 'KPI ≥ 80%',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      tooltip: `${offers?.accepted || 0} offer đồng ý trên tổng số offer đã có phản hồi (Mục tiêu chuẩn ≥ 80%)`
    }
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
      {cards.map((card, i) => (
        <KpiCard key={i} {...card} />
      ))}
    </div>
  )
}
