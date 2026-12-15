'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  X,
  FileText,
  Send,
  Ban,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  MapPin,
  Calendar,
  DollarSign,
  AlertTriangle,
  Mail,
  User,
  Phone,
  Percent
} from 'lucide-react'
import { CustomButton, ConfirmModal, Toast, useToast } from '@/src/components/common'
import { OfferItem, OfferStatus } from '../types/offer.types'
import { offersApi } from '../services/offers.api'

interface OfferDetailModalProps {
  isOpen: boolean
  onClose: () => void
  offer: OfferItem | null
  onOfferUpdated: () => void
}

export const OfferDetailModal: React.FC<OfferDetailModalProps> = ({
  isOpen,
  onClose,
  offer,
  onOfferUpdated
}) => {
  const [mounted, setMounted] = useState(false)
  const { toast, showToast, hideToast } = useToast()
  const [isSending, setIsSending] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!isOpen || !offer || !mounted) return null

  const candidate = offer.candidateId
  const candidateUser = candidate?.userId
  const candidateName = candidateUser?.name || candidate?.profileName || 'Ứng viên'
  const job = offer.jobDescriptionId
  const department = offer.departmentId

  const getStatusBadge = (status: OfferStatus) => {
    switch (status) {
      case OfferStatus.DRAFT:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#f2f7fc] text-[#3b526b] border border-[#dce8f5] whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />
            Bản nháp
          </span>
        )
      case OfferStatus.SENT:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
            <Send className="w-3.5 h-3.5" />
            Đang chờ phản hồi
          </span>
        )
      case OfferStatus.ACCEPTED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Đã đồng ý nhận việc
          </span>
        )
      case OfferStatus.DECLINED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
            <XCircle className="w-3.5 h-3.5" />
            Đã từ chối offer
          </span>
        )
      case OfferStatus.CANCELLED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-[#5b728a] border border-slate-200/80 whitespace-nowrap">
            <Ban className="w-3.5 h-3.5" />
            Đã thu hồi
          </span>
        )
      case OfferStatus.EXPIRED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200/80 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />
            Đã hết hạn
          </span>
        )
      default:
        return null
    }
  }

  const handleSend = async () => {
    try {
      setIsSending(true)
      await offersApi.sendOffer(offer._id)
      showToast('Đã gửi đề nghị nhận việc đến ứng viên!', 'success')
      onOfferUpdated()
      onClose()
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi gửi đề nghị nhận việc', 'error')
    } finally {
      setIsSending(false)
    }
  }

  const handleWithdraw = async () => {
    try {
      setIsWithdrawing(true)
      await offersApi.withdrawOffer(offer._id)
      showToast('Đã thu hồi đề nghị nhận việc thành công', 'success')
      setShowWithdrawConfirm(false)
      onOfferUpdated()
      onClose()
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi thu hồi đề nghị', 'error')
    } finally {
      setIsWithdrawing(false)
    }
  }

  const formattedSalary = Number(offer.salary || 0).toLocaleString('vi-VN')
  const formattedProbationSalary = Math.round(
    (Number(offer.salary || 0) * (offer.probationSalaryPercentage || 85)) / 100
  ).toLocaleString('vi-VN')

  return createPortal(
    <>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0b1f3a]/35 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="glass-modal w-full max-w-4xl my-8 overflow-hidden duration-200 rounded-3xl animate-in fade-in zoom-in">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#dce8f5]/80 bg-white/60">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-[#eff8ff] text-[#0052cc] border border-[#c3daf2]/70">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-extrabold text-[#0b1f3a]">Chi Tiết Lời Mời Nhận Việc</h2>
                  {getStatusBadge(offer.status)}
                </div>
                <p className="text-xs text-[#5b728a]">
                  Ngày tạo {new Date(offer.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 transition-colors rounded-full text-[#5b728a] hover:text-[#0b1f3a] hover:bg-[#eff8ff] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
            {/* Candidate & Position Banner */}
            <div className="flex flex-col justify-between gap-4 p-4 border border-[#c3daf2]/80 rounded-2xl bg-gradient-to-r from-[#eff8ff]/90 to-[#e0f2fe]/50 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="tc-brand-gradient flex items-center justify-center w-12 h-12 text-lg font-extrabold text-white shadow-xs rounded-2xl shrink-0">
                  {candidateName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0b1f3a]">{candidateName}</h3>
                  <div className="flex items-center gap-3 mt-1 text-xs text-[#5b728a]">
                    {candidateUser?.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-[#0052cc]" />
                        {candidateUser.email}
                      </span>
                    )}
                    {candidateUser?.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#0052cc]" />
                        {candidateUser.phone}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2 text-left border-t border-[#dce8f5] sm:text-right sm:border-t-0 sm:pt-0">
                <span className="text-xs font-medium text-[#5b728a]">Vị trí đề nghị</span>
                <p className="text-sm font-bold text-[#0b1f3a]">{offer.positionTitle}</p>
                <p className="text-xs text-[#5b728a]">{department?.name || 'Phòng ban'}</p>
              </div>
            </div>

            {/* Declined Alert */}
            {offer.status === OfferStatus.DECLINED && (
              <div className="flex items-start gap-3 p-4 text-xs border rounded-2xl bg-rose-50 border-rose-200 text-rose-800">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-rose-900">Ứng viên đã từ chối nhận việc</h4>
                  <p className="mt-1">
                    Lý do:{' '}
                    <span className="font-semibold">
                      {offer.declineReason || 'Không có lý do cụ thể'}
                    </span>
                  </p>
                  {offer.respondedAt && (
                    <p className="text-2xs text-rose-600 mt-0.5">
                      Thời điểm phản hồi: {new Date(offer.respondedAt).toLocaleString('vi-VN')}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Accepted Alert */}
            {offer.status === OfferStatus.ACCEPTED && (
              <div className="flex items-start gap-3 p-4 text-xs border rounded-2xl bg-emerald-50 border-emerald-200 text-emerald-800">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-900">Ứng viên đã chấp nhận Offer!</h4>
                  <p className="mt-1">
                    Đã xác thực chữ ký điện tử qua mã SMS OTP gửi đến số điện thoại ứng viên. Hồ sơ đã được tự động chuyển sang trạng thái{' '}
                    <strong>Nhận việc (HIRED)</strong>.
                  </p>
                  {offer.respondedAt && (
                    <p className="text-2xs text-emerald-600 mt-0.5">
                      Thời điểm xác nhận: {new Date(offer.respondedAt).toLocaleString('vi-VN')}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Offer Terms Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {/* Card 1: Official Salary */}
              <div className="p-3 sm:p-3.5 rounded-xl bg-white/75 border border-[#dce8f5] hover:bg-white hover:border-[#93c5fd] transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="flex items-center justify-center w-6 h-6 border rounded-lg bg-emerald-50 text-emerald-600 border-emerald-100 shrink-0">
                      <DollarSign className="w-3.5 h-3.5 stroke-[2.2]" />
                    </div>
                    <span className="text-[10px] font-bold text-[#5b728a] uppercase tracking-wider truncate">
                      Mức lương chính thức
                    </span>
                  </div>
                  <p className="text-sm font-extrabold leading-snug tracking-tight sm:text-base text-emerald-600 tabular-nums">
                    {formattedSalary} {offer.currency}
                  </p>
                </div>
                <p className="text-[11px] text-[#5b728a] mt-1 font-medium truncate">
                  Lương Gross hàng tháng
                </p>
              </div>

              {/* Card 2: Probation Salary */}
              <div className="p-3 sm:p-3.5 rounded-xl bg-white/75 border border-[#dce8f5] hover:bg-white hover:border-[#93c5fd] transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="flex items-center justify-center w-6 h-6 text-[#7c3aed] border border-violet-100 rounded-lg bg-violet-50 shrink-0">
                      <Percent className="w-3.5 h-3.5 stroke-[2.2]" />
                    </div>
                    <span className="text-[10px] font-bold text-[#5b728a] uppercase tracking-wider truncate">
                      Lương thử việc
                    </span>
                  </div>
                  <p className="text-sm font-extrabold leading-snug tracking-tight sm:text-base text-[#0b1f3a] tabular-nums">
                    {formattedProbationSalary} {offer.currency}
                  </p>
                </div>
                <p className="text-[11px] text-[#5b728a] mt-1 font-medium truncate">
                  {offer.probationSalaryPercentage}% trong {offer.probationDurationMonths} tháng
                </p>
              </div>

              {/* Card 3: Start Date */}
              <div className="p-3 sm:p-3.5 rounded-xl bg-white/75 border border-[#dce8f5] hover:bg-white hover:border-[#93c5fd] transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="flex items-center justify-center w-6 h-6 text-[#0052cc] border border-[#c3daf2]/70 rounded-lg bg-[#eff8ff] shrink-0">
                      <Calendar className="w-3.5 h-3.5 stroke-[2.2]" />
                    </div>
                    <span className="text-[10px] font-bold text-[#5b728a] uppercase tracking-wider truncate">
                      Ngày bắt đầu
                    </span>
                  </div>
                  <p className="text-sm font-extrabold leading-snug tracking-tight text-[#0052cc] sm:text-base tabular-nums">
                    {new Date(offer.startDate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <p
                  className="text-[11px] text-[#5b728a] mt-1 font-medium truncate"
                  title={offer.workLocation}
                >
                  Địa điểm: {offer.workLocation}
                </p>
              </div>

              {/* Card 4: Response Deadline */}
              <div className="p-3 sm:p-3.5 rounded-xl bg-white/75 border border-[#dce8f5] hover:bg-white hover:border-[#93c5fd] transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="flex items-center justify-center w-6 h-6 border rounded-lg bg-amber-50 text-amber-600 border-amber-100 shrink-0">
                      <Clock className="w-3.5 h-3.5 stroke-[2.2]" />
                    </div>
                    <span className="text-[10px] font-bold text-[#5b728a] uppercase tracking-wider truncate">
                      Hạn chót phản hồi
                    </span>
                  </div>
                  <p className="text-sm font-extrabold leading-snug tracking-tight sm:text-base text-amber-600 tabular-nums">
                    {new Date(offer.expirationDate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <p className="text-[11px] text-[#5b728a] mt-1 font-medium truncate">
                  {offer.sentAt
                    ? `Đã gửi lúc ${new Date(offer.sentAt).toLocaleDateString('vi-VN')}`
                    : 'Chưa gửi'}
                </p>
              </div>
            </div>

            {/* Benefits */}
            {offer.benefits && offer.benefits.length > 0 && (
              <div>
                <h4 className="text-[11px] font-bold text-[#1e3a5f] uppercase tracking-wider mb-2">
                  Quyền lợi và Đãi ngộ
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {offer.benefits.map((b, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-[#eff8ff] text-[#1e3a5f] text-xs font-medium border border-[#c3daf2]/70"
                    >
                      ✓ {b.replace(/^[-•*✓]\s*/, '')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Letter Preview */}
            <div>
              <h4 className="mb-2 text-xs font-bold tracking-wider uppercase text-[#1e3a5f]">
                Nội dung Thư mời (Offer Letter)
              </h4>
              <div
                className="p-6 rounded-2xl border border-[#dce8f5] bg-white shadow-2xs max-h-[400px] overflow-y-auto"
                dangerouslySetInnerHTML={{
                  __html:
                    offer.offerLetterHtml && offer.offerLetterHtml.trim().length > 0
                      ? offer.offerLetterHtml
                      : `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 680px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
  <div style="text-align: center; padding-bottom: 20px; border-bottom: 2px solid #e2e8f0;">
    <h1 style="color: #2563eb; margin: 0; font-size: 22px; font-weight: 700;">THƯ MỜI NHẬN VIỆC (JOB OFFER)</h1>
    <p style="color: #64748b; margin: 6px 0 0 0; font-size: 13px;">Công ty Cổ phần Giải pháp Công nghệ TalentCore</p>
  </div>

  <div style="padding: 20px 0;">
    <p>Kính gửi <strong>${candidateName}</strong>,</p>
    <p>Thay mặt Ban lãnh đạo cùng tập thể TalentCore, chúng tôi xin chúc mừng bạn đã xuất sắc vượt qua các vòng phỏng vấn và đánh giá chuyên môn vừa qua. Chúng tôi rất ấn tượng với năng lực và tiềm năng của bạn, và trân trọng gửi đến bạn lời mời gia nhập đội ngũ TalentCore với các thông tin chi tiết như sau:</p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 16px 0;">
      <h3 style="color: #0f172a; margin-top: 0; font-size: 15px; border-bottom: 1px solid #cbd5e1; padding-bottom: 8px;">1. THÔNG TIN VỊ TRÍ & ĐIỀU KIỆN LÀM VIỆC</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; width: 40%;">Vị trí công tác:</td>
          <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">${offer.positionTitle || 'Chuyên viên'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Phòng ban:</td>
          <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">${department?.name || 'TalentCore'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Hình thức hợp đồng:</td>
          <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">Toàn thời gian (Full-time)</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Địa điểm làm việc:</td>
          <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">${offer.workLocation || 'Tòa nhà TalentCore, TP. Hồ Chí Minh'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Thời gian bắt đầu làm việc:</td>
          <td style="padding: 6px 0; font-weight: 600; color: #2563eb;">${new Date(offer.startDate).toLocaleDateString('vi-VN')}</td>
        </tr>
      </table>

      <h3 style="color: #0f172a; margin-top: 16px; font-size: 15px; border-bottom: 1px solid #cbd5e1; padding-bottom: 8px;">2. CHẾ ĐỘ LƯƠNG & ĐÃI NGỘ</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; width: 40%;">Mức lương chính thức (Gross):</td>
          <td style="padding: 6px 0; font-weight: 700; color: #16a34a; font-size: 15px;">${formattedSalary} VND/tháng</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Thời gian thử việc:</td>
          <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">${offer.probationDurationMonths || 2} tháng</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Lương thử việc (${offer.probationSalaryPercentage || 85}%):</td>
          <td style="padding: 6px 0; font-weight: 600; color: #0f172a;">${formattedProbationSalary} VND/tháng</td>
        </tr>
      </table>

      ${
        offer.benefits && offer.benefits.length > 0
          ? `
      <h4 style="color: #0f172a; margin: 14px 0 6px 0; font-size: 13px;">Quyền lợi và phúc lợi:</h4>
      <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #334155;">
        ${offer.benefits.map((b) => `<li style="margin-bottom: 4px;">${b.replace(/^[-•*✓]\s*/, '')}</li>`).join('')}
      </ul>
      `
          : ''
      }
    </div>

    <p>Thư mời nhận việc này có hiệu lực phản hồi đến hết ngày <strong>${new Date(offer.expirationDate).toLocaleDateString('vi-VN')}</strong>. Bạn vui lòng xác nhận phản hồi trên Cổng thông tin ứng viên TalentCore.</p>
    <p style="margin-top: 24px;">Trân trọng,<br><strong>Phòng Nhân sự TalentCore</strong></p>
  </div>
</div>
                      `
                }}
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-[#dce8f5]/80 bg-white/60">
            <div>
              {(offer.status === OfferStatus.DRAFT || offer.status === OfferStatus.SENT) && (
                <button
                  type="button"
                  onClick={() => setShowWithdrawConfirm(true)}
                  disabled={isWithdrawing}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5" />
                  Thu hồi đề nghị
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold transition-colors text-[#3b526b] hover:text-[#0b1f3a] hover:bg-[#eff8ff] rounded-xl cursor-pointer"
              >
                Đóng
              </button>

              {offer.status === OfferStatus.DRAFT && (
                <CustomButton
                  variant="primary"
                  onClick={handleSend}
                  disabled={isSending}
                  icon={Send}
                >
                  Gửi đề nghị ngay cho ứng viên
                </CustomButton>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showWithdrawConfirm}
        onClose={() => setShowWithdrawConfirm(false)}
        onConfirm={handleWithdraw}
        title="Xác nhận thu hồi đề nghị"
        description={`Bạn có chắc chắn muốn thu hồi đề nghị nhận việc này của ứng viên "${candidateName}" không? Sau khi thu hồi, ứng viên sẽ không thể phản hồi offer này nữa.`}
        confirmText="Thu hồi offer"
        cancelText="Quay lại"
        variant="danger"
      />

      <Toast toast={toast} onClose={hideToast} />
    </>,
    document.body
  )
}
