'use client'

import React from 'react'
import { Calendar, Clock, Hourglass, CheckCircle2, BellRing } from 'lucide-react'
import { InterviewItem } from '../types/interview.types'

interface InterviewStatCardsProps {
  interviews: InterviewItem[]
  className?: string
}

export function InterviewStatCards({ interviews, className = '' }: InterviewStatCardsProps) {
  const totalCount = interviews.length

  const todayStr = new Date().toISOString().split('T')[0]

  const todayCount = interviews.filter((item) => {
    if (!item.date) return false
    const itemDate = new Date(item.date).toISOString().split('T')[0]
    return itemDate === todayStr
  }).length

  const pendingCount = interviews.filter((item) => {
    return (
      item.confirmationStatus === 'WAITING_DEPT_SCHEDULE' ||
      item.confirmationStatus === 'WAITING_HR_APPROVAL'
    )
  }).length

  const confirmedCount = interviews.filter((item) => {
    return (
      item.confirmationStatus === 'CONFIRMED' ||
      item.confirmationStatus === 'SCHEDULED' ||
      (!item.confirmationStatus && item.status === 'SCHEDULED')
    )
  }).length

  const actionNeededCount = interviews.filter((item) => {
    return (
      item.confirmationStatus === 'RESCHEDULE_REQUESTED' ||
      item.confirmationStatus === 'CANCEL_REQUESTED' ||
      item.isEscalated
    )
  }).length

  const statCardsConfig = [
    {
      id: 'all',
      label: 'TỔNG LỊCH PV',
      count: totalCount,
      icon: Calendar,
      iconBg: 'bg-[#eff8ff] text-[#0052cc] border-[#c3daf2]',
      blobGradient: 'from-[#0052cc]/15 via-[#0284c7]/10 to-transparent',
      ratioColor: 'bg-[#eff8ff] text-[#0052cc] border-[#c3daf2]'
    },
    {
      id: 'today',
      label: 'HÔM NAY',
      count: todayCount,
      icon: Clock,
      iconBg: 'bg-[#e0f2fe] text-[#0284c7] border-[#bae6fd]',
      blobGradient: 'from-[#0284c7]/15 via-[#06b6d4]/10 to-transparent',
      ratioColor: 'bg-[#e0f2fe] text-[#0284c7] border-[#bae6fd]'
    },
    {
      id: 'pending',
      label: 'CHỜ DUYỆT / LÊN LỊCH',
      count: pendingCount,
      icon: Hourglass,
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200/80',
      blobGradient: 'from-amber-500/15 via-orange-400/10 to-transparent',
      ratioColor: 'bg-amber-50 text-amber-700 border-amber-200/80'
    },
    {
      id: 'confirmed',
      label: 'ĐÃ XÁC NHẬN',
      count: confirmedCount,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
      blobGradient: 'from-emerald-500/15 via-teal-400/10 to-transparent',
      ratioColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
    },
    {
      id: 'action_needed',
      label: 'CẦN XỬ LÝ',
      count: actionNeededCount,
      icon: BellRing,
      iconBg: 'bg-rose-50 text-rose-600 border-rose-200/80',
      blobGradient: 'from-rose-500/15 via-pink-400/10 to-transparent',
      ratioColor: 'bg-rose-50 text-rose-700 border-rose-200/80'
    }
  ]

  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 ${className}`}>
      {statCardsConfig.map((card) => {
        const IconComponent = card.icon
        const percentRatio = totalCount > 0 ? Math.round((card.count / totalCount) * 100) : 0

        return (
          <div
            key={card.id}
            className="glass-kpi-card relative rounded-2xl p-2.5 px-3 hover:bg-white/82 hover:border-[#93c5fd] overflow-hidden flex items-center gap-2.5 min-w-0"
          >
            {/* Ambient Accent background */}
            <div
              className={`absolute -bottom-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br ${card.blobGradient} blur-lg pointer-events-none`}
            />

            {/* Left: Icon Badge */}
            <div
              className={`w-8.5 h-8.5 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs ${card.iconBg}`}
            >
              <IconComponent size={16} className="stroke-[2.2]" />
            </div>

            {/* Right: Label + Count & Dynamic Percentage Ratio */}
            <div className="relative z-10 flex-1 min-w-0">
              <span className="text-[10px] font-extrabold tracking-[0.04em] text-[#5b728a] uppercase block whitespace-nowrap leading-tight">
                {card.label}
              </span>
              <div className="flex items-baseline justify-between gap-1 mt-1">
                <span className="text-lg font-extrabold text-[#0b1f3a] tracking-[-0.02em] tabular-nums leading-none">
                  {card.count}
                </span>
                <span
                  className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 tabular-nums leading-none ${card.ratioColor}`}
                >
                  {percentRatio}%
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default InterviewStatCards
