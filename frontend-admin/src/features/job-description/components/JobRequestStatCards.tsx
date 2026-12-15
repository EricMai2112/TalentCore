'use client'

import React from 'react'
import { FileText, Clock, CheckCircle2, XCircle, Briefcase, BookCheck } from 'lucide-react'
import { JobDescription, JobStatus } from '../types/job-description.types'

interface JobRequestStatCardsProps {
  jobs: JobDescription[]
  selectedStatus?: string
  onSelectStatus?: (status: string) => void
  className?: string
}

export function JobRequestStatCards({ jobs, className = '' }: JobRequestStatCardsProps) {
  // Metrics calculation based on input jobs
  const totalCount = jobs.length
  const pendingCount = jobs.filter((j) => j.status === JobStatus.PENDING).length
  const approvedCount = jobs.filter((j) => j.status === JobStatus.APPROVED).length
  const rejectedCount = jobs.filter((j) => j.status === JobStatus.REJECTED).length
  const jdCreatedCount = jobs.filter((j) => j.status === JobStatus.JD_CREATED).length
  const completedCount = jobs.filter((j) => j.status === JobStatus.COMPLETED).length

  const statCardsConfig = [
    {
      id: 'all',
      label: 'TỔNG YÊU CẦU',
      count: totalCount,
      icon: FileText,
      iconBg: 'bg-[#eff8ff] text-[#0052cc] border-[#c3daf2]',
      blobGradient: 'from-[#0052cc]/15 via-[#0284c7]/10 to-transparent',
      ratioColor: 'bg-[#eff8ff] text-[#0052cc] border-[#c3daf2]'
    },
    {
      id: JobStatus.PENDING,
      label: 'CHỜ DUYỆT',
      count: pendingCount,
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200/80',
      blobGradient: 'from-amber-500/15 via-orange-400/10 to-transparent',
      ratioColor: 'bg-amber-50 text-amber-700 border-amber-200/80'
    },
    {
      id: JobStatus.APPROVED,
      label: 'ĐÃ DUYỆT',
      count: approvedCount,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
      blobGradient: 'from-emerald-500/15 via-teal-400/10 to-transparent',
      ratioColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
    },
    {
      id: JobStatus.REJECTED,
      label: 'TỪ CHỐI',
      count: rejectedCount,
      icon: XCircle,
      iconBg: 'bg-rose-50 text-rose-600 border-rose-200/80',
      blobGradient: 'from-rose-500/15 via-pink-400/10 to-transparent',
      ratioColor: 'bg-rose-50 text-rose-700 border-rose-200/80'
    },
    {
      id: JobStatus.JD_CREATED,
      label: 'ĐÃ TẠO JD',
      count: jdCreatedCount,
      icon: Briefcase,
      iconBg: 'bg-[#e0f2fe] text-[#0284c7] border-[#bae6fd]',
      blobGradient: 'from-[#0284c7]/15 via-[#06b6d4]/10 to-transparent',
      ratioColor: 'bg-[#e0f2fe] text-[#0284c7] border-[#bae6fd]'
    },
    {
      id: JobStatus.COMPLETED,
      label: 'HOÀN THÀNH',
      count: completedCount,
      icon: BookCheck,
      iconBg: 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
      blobGradient: 'from-cyan-500/15 via-sky-400/10 to-transparent',
      ratioColor: 'bg-cyan-50 text-cyan-700 border-cyan-200/80'
    }
  ]

  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 ${className}`}>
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
              className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs ${card.iconBg}`}
            >
              <IconComponent size={15} className="stroke-[2.2]" />
            </div>

            {/* Right: Label + Count & Dynamic Percentage Ratio */}
            <div className="relative z-10 flex-1 min-w-0">
              <span className="text-[9.5px] font-extrabold tracking-[0.04em] text-[#5b728a] uppercase block whitespace-nowrap leading-tight">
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

export default JobRequestStatCards
