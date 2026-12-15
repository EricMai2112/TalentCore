'use client'

import { Info } from 'lucide-react'
import { Position } from '../types/job-description.types'

interface CriteriaBenchmarkHintProps {
  position?: Position | null
  positionTitle?: string
  totalCriteriaCount: number
}

export default function CriteriaBenchmarkHint({
  position,
  positionTitle,
  totalCriteriaCount
}: CriteriaBenchmarkHintProps) {
  if (totalCriteriaCount === 0) return null

  const titleToShow = position
    ? typeof position === 'object'
      ? position.name
      : position
    : positionTitle || 'Vị trí này'

  return (
    <div className="p-4 bg-[#eff8ff]/80 backdrop-blur-md border border-[#c3daf2] rounded-2xl flex items-start gap-3.5 text-xs text-[#0b1f3a] shadow-2xs">
      <div className="p-2 bg-[#0052cc]/10 text-[#0052cc] rounded-xl shrink-0 mt-0.5">
        <Info size={16} />
      </div>
      <div className="space-y-1">
        <span className="font-extrabold uppercase tracking-wider block text-[#0052cc] text-[11px]">
          Gợi ý chuẩn Tham chiếu
        </span>
        <p className="text-[#3b526b] text-xs leading-relaxed font-medium">
          Đối với vị trí <strong className="text-[#0b1f3a] font-bold">{titleToShow}</strong>:
          Thường dành <strong className="text-rose-600 font-bold">50% - 70% tổng trọng số</strong>{' '}
          cho nhóm tiêu chí <span className="text-rose-600 font-bold">🔴 Bắt buộc</span>,{' '}
          <strong className="text-[#0052cc] font-bold">20% - 35%</strong> cho nhóm{' '}
          <span className="text-[#0052cc] font-bold">🔵 Ưu tiên</span> và phần còn lại cho tiêu chí.
        </p>
      </div>
    </div>
  )
}
