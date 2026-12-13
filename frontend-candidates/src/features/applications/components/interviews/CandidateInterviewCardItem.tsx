'use client'

import { useState, useEffect } from 'react'
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  User,
  Building2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from 'lucide-react'
import { CandidateInterviewItem } from '../../types/application.types'
import { candidateInterviewsApi } from '../../services/candidate-interviews.api'
import { HrContactNoteCallout } from './HrContactNoteCallout'
import { CancelInterviewModal } from './CancelInterviewModal'
import { ConfirmInterviewModal } from './ConfirmInterviewModal'

interface CandidateInterviewCardItemProps {
  interview: CandidateInterviewItem
  onStatusUpdated?: () => void
}

export function CandidateInterviewCardItem({
  interview,
  onStatusUpdated
}: CandidateInterviewCardItemProps) {
  const [confirmationStatus, setConfirmationStatus] = useState<string>(
    interview.confirmationStatus || 'PENDING'
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
    const effectiveDeadline =
    interview.confirmationDeadline ||
    (interview.createdAt
      ? new Date(new Date(interview.createdAt).getTime() + 1 * 24 * 60 * 60 * 1000).toISOString()
      : interview.date
        ? new Date(new Date(interview.date).getTime() - 24 * 60 * 60 * 1000).toISOString()
        : '');
  const isDeadlinePassed = effectiveDeadline ? new Date() > new Date(effectiveDeadline) : false;

  useEffect(() => {
    if (interview.confirmationStatus) {
      setConfirmationStatus(interview.confirmationStatus)
    }
  }, [interview.confirmationStatus])

  const job = interview.jobDescriptionId
  const deptName =
    typeof job?.departmentId === 'object' ? job?.departmentId?.name : 'Phòng ban'
  const jobTitle = job?.title || 'Vị trí tuyển dụng'

  const interviewerName =
    interview.interviewerId?.name ||
    interview.interviewerIds?.[0]?.name ||
    'Hội đồng phỏng vấn'

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = d.getFullYear()
    return `${day}/${month}/${year}`
  }

  const handleConfirm = async () => {
    setIsSubmitting(true)
    const ok = await candidateInterviewsApi.confirmInterview(interview._id)
    if (ok) {
      setConfirmationStatus('CONFIRMED')
      if (onStatusUpdated) onStatusUpdated()
    }
    setIsSubmitting(false)
  }

  const getStatusBadge = () => {
    switch (interview.status) {
      case 'COMPLETED':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1.5 shrink-0">
            <CheckCircle2 size={13} className="text-emerald-600" />
            <span>Hoàn thành</span>
          </span>
        )
      case 'CANCELLED':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center gap-1.5 shrink-0">
            <XCircle size={13} className="text-rose-600" />
            <span>Đã hủy / Từ chối</span>
          </span>
        )
      case 'SCHEDULED':
      case 'UPCOMING':
      case 'IN_PROGRESS':
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#eff8ff] text-[#0052cc] border border-[#bae6fd] inline-flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4] animate-pulse" />
            <span>Đã lên lịch</span>
          </span>
        )
    }
  }

  const getConfirmationBadge = () => {
    if (interview.status === 'COMPLETED' || interview.status === 'CANCELLED') return null

    switch (confirmationStatus) {
      case 'CONFIRMED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
            ✓ Đã xác nhận tham gia
          </span>
        )
      case 'CANCEL_REQUESTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            ⚠️ Đã gửi yêu cầu hủy lịch (Chờ duyệt)
          </span>
        )
      case 'PENDING':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200 animate-pulse">
            ⚠️ Chờ xác nhận tham gia
          </span>
        )
    }
  }

  return (
    <>
      <div className="p-5 sm:p-6 bg-white border border-[#dce8f5] rounded-[26px] shadow-[0_14px_34px_rgba(11,31,58,0.06)] hover:border-[#93c5fd] transition-all space-y-4">
        {/* Card Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                {jobTitle}
              </h3>
              {getConfirmationBadge()}
              {confirmationStatus !== 'CONFIRMED' && interview.status !== 'CANCELLED' && effectiveDeadline && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 inline-flex items-center gap-1 shadow-2xs">
                  <Clock size={11} className="text-amber-600" />
                  <span>Hạn phản hồi: {formatDate(effectiveDeadline)}</span>
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <Building2 size={13} className="text-slate-400" />
              <span>{deptName}</span>
            </p>
          </div>

          <div>{getStatusBadge()}</div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-[#3b526b]">
          <div className="flex items-center gap-2.5 bg-[#f5f9fe] border border-[#e3eef9] rounded-2xl p-3.5">
            <Calendar className="text-[#0052cc] shrink-0" size={17} />
            <div>
              <span className="text-[11px] text-[#5b728a] block font-medium">Thời gian</span>
              <span className="font-bold text-[#0b1f3a]">
                {interview.startTime} - {interview.endTime}, {formatDate(interview.date)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-[#f5f9fe] border border-[#e3eef9] rounded-2xl p-3.5">
            {interview.locationType === 'ONLINE' ? (
              <Video className="text-[#06b6d4] shrink-0" size={17} />
            ) : (
              <MapPin className="text-amber-600 shrink-0" size={17} />
            )}
            <div>
              <span className="text-[11px] text-[#5b728a] block font-medium">Hình thức</span>
              <span className="font-bold text-[#0b1f3a]">
                {interview.locationType === 'ONLINE'
                  ? 'Online (Jitsi Meet)'
                  : interview.offsiteLocation || 'Trực tiếp tại văn phòng'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-[#f5f9fe] border border-[#e3eef9] rounded-2xl p-3.5">
            <User className="text-[#0284c7] shrink-0" size={17} />
            <div>
              <span className="text-[11px] text-[#5b728a] block font-medium">Người phỏng vấn</span>
              <span className="font-bold text-[#0b1f3a]">{interviewerName}</span>
            </div>
          </div>
        </div>

        {/* HR Support Zalo/Phone Contact Callout Note */}
        {(interview.status === 'SCHEDULED' || interview.status === 'UPCOMING' || interview.status === 'IN_PROGRESS') && !isDeadlinePassed && (
          <HrContactNoteCallout phone="0987654321" zaloPhone="0987654321" />
        )}

        {/* Card Footer Actions */}
        {(interview.status === 'SCHEDULED' || interview.status === 'UPCOMING' || interview.status === 'IN_PROGRESS') && (
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center sm:justify-end gap-2 pt-3 border-t border-slate-100">
            {confirmationStatus !== 'CONFIRMED' && confirmationStatus !== 'CANCEL_REQUESTED' && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsConfirmModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer w-full sm:w-auto"
              >
                <CheckCircle2 size={14} />
                <span>Xác nhận phỏng vấn</span>
              </button>
            )}

            {confirmationStatus !== 'CANCEL_REQUESTED' && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsCancelModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs border border-rose-200 transition-colors cursor-pointer w-full sm:w-auto"
              >
                <AlertTriangle size={14} />
                <span>Yêu cầu hủy lịch phỏng vấn</span>
              </button>
            )}

            {confirmationStatus === 'CONFIRMED' && (interview.locationType === 'ONLINE' || !interview.locationType) && interview.meetingLink && (
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition-colors cursor-pointer w-full sm:w-auto"
              >
                <Video size={14} />
                <span>Vào phòng phỏng vấn</span>
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        )}
      </div>

      <ConfirmInterviewModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        interview={interview}
        onSuccess={() => {
          setConfirmationStatus('CONFIRMED')
          if (onStatusUpdated) onStatusUpdated()
        }}
      />

      <CancelInterviewModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        interview={interview}
        onSuccess={() => {
          setConfirmationStatus('CANCEL_REQUESTED')
          if (onStatusUpdated) onStatusUpdated()
        }}
      />
    </>
  )
}
