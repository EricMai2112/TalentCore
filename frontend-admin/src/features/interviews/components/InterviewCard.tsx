'use client'

import React from 'react'
import {
  Calendar as CalendarIcon,
  Clock,
  User as UserIcon,
  Building2,
  Video,
  ExternalLink,
  MoreVertical,
  MessageSquare,
  Edit3,
  AlertTriangle,
  Check,
  Bell,
  Eye
} from 'lucide-react'
import {
  InterviewItem,
  InterviewStatus,
  InterviewResult,
  LocationType
} from '../types/interview.types'
import { InterviewWorkflowStatusBadge } from './InterviewWorkflowStatusBadge'
import { useAuth } from '@/src/providers/AuthProvider'
import { UserRole } from '@/src/features/users/types/user.types'
import { CustomActionMenu, CustomAvatar } from '@/src/components/common'
import { useRouter } from 'next/navigation'

interface InterviewCardProps {
  item: InterviewItem
  index?: number
  onOpenStatusModal?: (interview: InterviewItem) => void
  onOpenCandidateDetailModal?: (interview: InterviewItem) => void
  onApproveCandidateCancellation?: (interview: InterviewItem) => void
  onOpenDeptScheduleModal?: (interview: InterviewItem) => void
  onRejectDeptCv?: (interview: InterviewItem) => void
  onApproveHrSchedule?: (interview: InterviewItem) => void
  activeMenuId: string | null
  setActiveMenuId: (id: string | null) => void
  formatDate: (dateStr?: string) => string
  getStatusBadge: (status: InterviewStatus, confirmationStatus?: string) => React.ReactNode
  getResultBadge: (result: InterviewResult) => React.ReactNode
}

export default function InterviewCard({
  item,
  index = 0,
  onOpenStatusModal,
  onOpenCandidateDetailModal,
  onApproveCandidateCancellation,
  onOpenDeptScheduleModal,
  onRejectDeptCv,
  onApproveHrSchedule,
  activeMenuId,
  setActiveMenuId,
  formatDate,
  getStatusBadge,
  getResultBadge
}: InterviewCardProps) {
  const router = useRouter()
  const { user: currentUser } = useAuth()
  const roleStr = currentUser?.role as string | undefined
  const isHrAdmin = roleStr === UserRole.HR_ADMIN || roleStr === 'HR_ADMIN' || roleStr === 'ADMIN'
  const isDeptManager = roleStr === UserRole.DEPARTMENT_MANAGER || roleStr === 'DEPARTMENT_MANAGER'
  const isApproved =
    item.confirmationStatus === 'SCHEDULED' || item.confirmationStatus === 'CONFIRMED'

  const cand = item.candidateId
  const candName = typeof cand === 'object' ? cand?.fullName || cand?.name : 'Ứng viên'
  const jobTitle =
    typeof item.jobDescriptionId === 'object' ? item.jobDescriptionId?.title : 'Vị trí tuyển dụng'
  const interviewerName =
    typeof item.interviewerId === 'object'
      ? item.interviewerId?.name || item.interviewerId?.email
      : 'Chưa chỉ định'

  const getInitials = (nameStr: string) => {
    if (!nameStr) return 'U'
    const parts = nameStr.trim().split(' ')
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }

  const initials = getInitials(candName || '')
  const isCancelRequested = item.confirmationStatus === 'CANCEL_REQUESTED'

  const candEmail = typeof cand === 'object' ? cand?.email || 'N/A' : 'N/A'
  const deptObj =
    typeof item.jobDescriptionId === 'object' ? item.jobDescriptionId?.departmentId : null
  const deptName = typeof deptObj === 'object' ? deptObj?.name : 'Phòng ban'

  const isCandidateRejected =
    item.confirmationStatus === 'REJECTED' ||
    item.confirmationStatus === 'CANCELLED' ||
    item.status === InterviewStatus.CANCELLED ||
    (typeof item.applicationId === 'object' &&
      ((item.applicationId as any)?.status === 'REJECTED' ||
        (item.applicationId as any)?.reviewStatus === 'Rejected'))

  return (
    <tr
      className={`transition-colors group hover:bg-[#eff8ff]/70 border-b border-[#dce8f5]/50 last:border-b-0 ${
        index % 2 === 0 ? '' : 'bg-white/25'
      } ${item.isEscalated ? 'bg-rose-500/5' : ''}`}
    >
      {/* 1. Candidate Name & Email */}
      <td className="px-4 py-3.5 align-middle">
        <div className="flex items-center gap-2.5">
          <CustomAvatar
            name={candName}
            src={typeof cand === 'object' ? (cand as any)?.avatar || (cand as any)?.userId?.avatar : undefined}
          />
          <div className="min-w-0 max-w-[165px]">
            <p
              className="text-[13px] font-bold text-[#0b1f3a] group-hover:text-[#0052cc] transition-colors truncate"
              title={candName}
            >
              {candName}
            </p>
            <p className="text-[#5b728a] font-medium text-[11px] truncate" title={candEmail}>
              {candEmail}
            </p>
          </div>
        </div>
      </td>

      {/* 2. Position Title */}
      <td className="px-3.5 py-3.5 align-middle">
        <p className="text-[13px] font-bold text-[#0b1f3a] truncate max-w-[155px]" title={jobTitle}>
          {jobTitle}
        </p>
      </td>

      {/* 3. Department Name */}
      <td className="px-3.5 py-3.5 align-middle font-medium text-[#1e3a5f] text-[13px]">
        <span className="truncate block max-w-[125px] font-semibold text-[#1e3a5f]">
          {deptName}
        </span>
      </td>

      {/* 4. Date, Time & Location */}
      <td className="px-3.5 py-3.5 align-middle whitespace-nowrap">
        {item.confirmationStatus === 'WAITING_DEPT_SCHEDULE' || !item.date || !item.startTime ? (
          <div className="inline-flex items-center gap-1.5 font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 text-[11.5px] shadow-2xs whitespace-nowrap">
            <Clock size={13} className="text-amber-500 shrink-0" />
            <span>Chưa xếp lịch</span>
          </div>
        ) : item.confirmationStatus === 'WAITING_HR_APPROVAL' ? (
          <div className="space-y-1 text-[#3b526b] text-[11px] font-medium">
            <div className="flex items-center gap-1.5 font-bold text-[#0052cc] text-[13px] whitespace-nowrap tabular-nums">
              <Clock size={12} className="text-[#0284c7] shrink-0" />
              <span>
                {item.startTime} - {item.endTime}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[#5b728a] whitespace-nowrap tabular-nums">
              <CalendarIcon size={12} className="text-[#5b728a] shrink-0" />
              <span>{formatDate(item.date)}</span>
            </div>
            <span className="inline-block text-[10px] font-extrabold text-[#0284c7] bg-[#eff8ff] px-2 py-0.5 rounded-full border border-[#c3daf2] whitespace-nowrap">
              Dự kiến (Chờ HR duyệt)
            </span>
          </div>
        ) : (
          <div className="space-y-1 text-[#3b526b] text-[11px] font-medium">
            <div className="flex items-center gap-1.5 font-bold text-[#0b1f3a] text-[13px] whitespace-nowrap tabular-nums">
              <Clock size={12} className="text-[#0052cc] shrink-0" />
              <span>
                {item.startTime} - {item.endTime}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[#5b728a] whitespace-nowrap tabular-nums">
              <CalendarIcon size={12} className="text-[#5b728a] shrink-0" />
              <span>{formatDate(item.date)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#3b526b] whitespace-nowrap">
              {item.locationType === LocationType.OFFSITE ? (
                <>
                  <Building2 size={12} className="text-amber-500 shrink-0" />
                  <span className="truncate max-w-[125px]" title={item.offsiteLocation || 'Offsite'}>
                    {item.offsiteLocation || 'Offsite'}
                  </span>
                </>
              ) : (
                <>
                  <Video size={12} className="text-[#0284c7] shrink-0" />
                  <span>Online</span>
                </>
              )}
            </div>
          </div>
        )}
      </td>

      {/* 5. Interviewer Name */}
      <td className="px-3.5 py-3.5 align-middle font-semibold text-[#0b1f3a] text-[13px]">
        <span className="truncate block max-w-[140px]">{interviewerName}</span>
      </td>

      {/* 6. Status (Clean & Compact) */}
      <td className="px-3.5 py-3.5 text-left align-middle whitespace-nowrap">
        <div className="flex items-center justify-start">
          <InterviewWorkflowStatusBadge
            status={item.status}
            confirmationStatus={item.confirmationStatus}
          />
        </div>
      </td>

      {/* 7. Actions */}
      <td className="px-4 py-3.5 text-center align-middle">
        <div className="flex items-center justify-center">
          <CustomActionMenu
            menuWidthClass="min-w-[210px]"
            items={[
              {
                id: 'candidate_detail',
                label: 'Xem chi tiết ứng viên',
                icon: <Eye size={14} />,
                variant: 'primary',
                hidden: !onOpenCandidateDetailModal,
                onClick: () => onOpenCandidateDetailModal?.(item)
              },
              {
                id: 'dept_schedule',
                label:
                  item.confirmationStatus === 'WAITING_DEPT_SCHEDULE'
                    ? 'Xếp lịch phỏng vấn'
                    : isHrAdmin
                      ? 'Chỉnh sửa lịch phỏng vấn'
                      : 'Cập nhật lịch phỏng vấn',
                icon:
                  item.confirmationStatus === 'WAITING_DEPT_SCHEDULE' ? (
                    <CalendarIcon size={14} />
                  ) : (
                    <Edit3 size={14} />
                  ),
                variant: item.confirmationStatus === 'WAITING_DEPT_SCHEDULE' ? 'warning' : 'indigo',
                hidden:
                  !onOpenDeptScheduleModal ||
                  isCandidateRejected ||
                  (!isHrAdmin && !isDeptManager) ||
                  (!isHrAdmin &&
                    item.confirmationStatus !== 'WAITING_DEPT_SCHEDULE' &&
                    item.confirmationStatus !== 'WAITING_HR_APPROVAL'),
                onClick: () => onOpenDeptScheduleModal?.(item)
              },
              {
                id: 'dept_reject',
                label: 'Từ chối ứng viên',
                icon: <AlertTriangle size={14} />,
                variant: 'danger',
                hidden:
                  !isDeptManager ||
                  isCandidateRejected ||
                  item.confirmationStatus !== 'WAITING_DEPT_SCHEDULE' ||
                  !onRejectDeptCv,
                onClick: () => onRejectDeptCv?.(item)
              },
              {
                id: 'hr_approve',
                label: 'Duyệt lịch phỏng vấn',
                icon: <Check size={14} />,
                variant: 'success',
                hidden:
                  !isHrAdmin ||
                  item.confirmationStatus !== 'WAITING_HR_APPROVAL' ||
                  !onApproveHrSchedule,
                onClick: () => onApproveHrSchedule?.(item)
              },
              {
                id: 'google_meet',
                label: 'Vào Jetsi Meet',
                icon: <Video size={14} />,
                variant: 'primary',
                href: item.meetingLink,
                target: '_blank',
                hidden:
                  !isApproved || item.locationType !== LocationType.ONLINE || !item.meetingLink
              },
              {
                id: 'cancel_approve',
                label: 'Duyệt hủy lịch phỏng vấn',
                icon: <AlertTriangle size={14} />,
                variant: 'danger',
                hidden: !isHrAdmin || !isCancelRequested || !onApproveCandidateCancellation,
                onClick: () => onApproveCandidateCancellation?.(item)
              },
              {
                id: 'evaluate',
                label: 'Đánh giá phỏng vấn',
                icon: <MessageSquare size={14} />,
                variant: 'primary',
                onClick: () => router.push(`/interviews/${item._id}/evaluate`)
              }
            ]}
          />
        </div>
      </td>
    </tr>
  )
}
