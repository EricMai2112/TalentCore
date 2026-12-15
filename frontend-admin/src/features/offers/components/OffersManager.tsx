'use client'

import React, { useState, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Plus,
  Search,
  FileText,
  Send,
  Eye,
  Ban,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Briefcase,
  Calendar,
  RotateCcw,
  Edit3
} from 'lucide-react'
import {
  CustomTableContainer,
  CustomInput,
  CustomSelect,
  CustomButton,
  CustomActionMenu,
  CustomActionMenuItem,
  Toast,
  useToast,
  CustomAvatar
} from '@/src/components/common'
import { OfferStatCards } from './OfferStatCards'
import { OfferDetailModal } from './OfferDetailModal'
import { OfferItem, OfferStatus, OfferStatsSummary } from '../types/offer.types'
import { useQueryClient } from '@tanstack/react-query'
import { useOffersQuery, offerKeys } from '../hooks/useOffersQuery'
import { useSendOfferMutation, useWithdrawOfferMutation } from '../hooks/useOfferMutations'
import { Department } from '@/src/features/departments/types/department.types'

interface OffersManagerProps {
  initialOffers?: OfferItem[]
  initialTotal?: number
  initialStats?: OfferStatsSummary
  initialDepartments?: Department[]
  initialApplications?: any[]
}

export const OffersManager: React.FC<OffersManagerProps> = ({
  initialOffers = [],
  initialTotal = 0,
  initialStats,
  initialDepartments = [],
  initialApplications = []
}) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast, showToast, hideToast } = useToast()

  const initialSearchParam = searchParams.get('search') || ''
  const initialStatusParam = searchParams.get('status') || 'ALL'

  const [search, setSearch] = useState(initialSearchParam)
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatusParam)
  const [selectedDepartment, setSelectedDepartment] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  React.useEffect(() => {
    const s = searchParams.get('search')
    if (s !== null && s !== search) {
      setSearch(s)
      setCurrentPage(1)
    }
    const st = searchParams.get('status')
    if (st !== null && st !== selectedStatus) {
      setSelectedStatus(st)
      setCurrentPage(1)
    }
  }, [searchParams])

  // Active action menu id
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)

  // Modal states
  const [selectedOfferForDetail, setSelectedOfferForDetail] = useState<OfferItem | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  // TanStack Query for Offers
  const queryParams = React.useMemo(
    () => ({
      page: currentPage,
      limit: pageSize,
      status: selectedStatus === 'ALL' ? undefined : selectedStatus,
      departmentId: selectedDepartment === 'ALL' ? undefined : selectedDepartment,
      search: search ? search.trim() : undefined
    }),
    [currentPage, selectedStatus, selectedDepartment, search]
  )

  const isDefaultView =
    currentPage === 1 &&
    selectedStatus === 'ALL' &&
    selectedDepartment === 'ALL' &&
    !search

  const initialData = React.useMemo(() => {
    if (isDefaultView && initialOffers.length > 0) {
      return {
        items: initialOffers,
        total: initialTotal,
        page: 1,
        limit: pageSize,
        totalPages: Math.ceil(initialTotal / pageSize),
        stats: initialStats
      }
    }
    return undefined
  }, [isDefaultView, initialOffers, initialTotal, initialStats, pageSize])

  const { data, isLoading, isFetching } = useOffersQuery({
    params: queryParams,
    initialData
  })

  const offers = data?.items || []
  const total = data?.total || 0
  const stats = data?.stats
  const loading = isLoading || isFetching

  const queryClient = useQueryClient()
  const refetchOffers = () => {
    queryClient.invalidateQueries({ queryKey: offerKeys.all })
  }

  const sendOfferMutation = useSendOfferMutation()
  const withdrawOfferMutation = useWithdrawOfferMutation()

  const handleResetFilters = () => {
    setSearch('')
    setSelectedDepartment('ALL')
    setSelectedStatus('ALL')
    setCurrentPage(1)
  }

  const handleOpenDetail = (offer: OfferItem) => {
    setSelectedOfferForDetail(offer)
    setIsDetailModalOpen(true)
  }

  const handleSendOffer = async (offer: OfferItem) => {
    try {
      await sendOfferMutation.mutateAsync(offer._id)
      showToast('Đã gửi đề nghị nhận việc đến ứng viên!', 'success')
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi gửi đề nghị nhận việc', 'error')
    }
  }

  const handleWithdrawOffer = async (offer: OfferItem) => {
    try {
      await withdrawOfferMutation.mutateAsync(offer._id)
      showToast('Đã thu hồi đề nghị nhận việc thành công', 'success')
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi thu hồi đề nghị', 'error')
    }
  }

  const getStatusBadge = (status: OfferStatus) => {
    switch (status) {
      case OfferStatus.DRAFT:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-bold bg-[#f2f7fc] text-[#3b526b] border border-[#dce8f5] whitespace-nowrap">
            <Clock className="w-3 h-3 shrink-0" />
            Bản nháp
          </span>
        )
      case OfferStatus.SENT:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-bold bg-amber-50 text-amber-700 border border-amber-200/80 whitespace-nowrap">
            <Send className="w-3 h-3 shrink-0" />
            Chờ phản hồi
          </span>
        )
      case OfferStatus.ACCEPTED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3 shrink-0" />
            Đã đồng ý
          </span>
        )
      case OfferStatus.DECLINED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-bold bg-rose-50 text-rose-700 border border-rose-200/80 whitespace-nowrap">
            <XCircle className="w-3 h-3 shrink-0" />
            Đã từ chối
          </span>
        )
      case OfferStatus.CANCELLED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-bold bg-slate-100 text-[#5b728a] border border-slate-200/70 whitespace-nowrap">
            <Ban className="w-3 h-3 shrink-0" />
            Đã thu hồi
          </span>
        )
      case OfferStatus.EXPIRED:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-bold bg-orange-50 text-orange-700 border border-orange-200/80 whitespace-nowrap">
            <Clock className="w-3 h-3 shrink-0" />
            Đã quá hạn
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-3">
      {/* Toast Notification */}
      <Toast toast={toast} onClose={hideToast} position="bottom-right" />

      {/* Metrics Stat Cards */}
      <OfferStatCards offers={offers} stats={stats} />

      {/* Filters Toolbar with Action Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
          {/* Search Input for Candidate / Position */}
          <div className="w-full sm:w-64 lg:w-72">
            <CustomInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Tìm theo ứng viên, vị trí..."
              icon={<Search size={15} />}
              className="!py-1.5 !rounded-xl text-xs"
            />
          </div>

          {/* Department Filter */}
          <CustomSelect
            value={selectedDepartment}
            onChange={(val) => {
              setSelectedDepartment(val)
              setCurrentPage(1)
            }}
            size="sm"
            className="w-full sm:w-auto"
            placeholder="Tất cả phòng ban"
            options={[
              { value: 'ALL', label: 'Tất cả phòng ban' },
              ...initialDepartments.map((d) => ({
                value: d._id,
                label: d.name
              }))
            ]}
            icon={<Building2 size={14} />}
          />

          {/* Status Filter */}
          <CustomSelect
            value={selectedStatus}
            onChange={(val) => {
              setSelectedStatus(val)
              setCurrentPage(1)
            }}
            size="sm"
            className="w-full sm:w-auto"
            placeholder="Tất cả trạng thái"
            options={[
              { value: 'ALL', label: 'Tất cả trạng thái' },
              { value: OfferStatus.DRAFT, label: 'Bản nháp' },
              { value: OfferStatus.SENT, label: 'Chờ phản hồi' },
              { value: OfferStatus.ACCEPTED, label: 'Đã chấp nhận' },
              { value: OfferStatus.DECLINED, label: 'Đã từ chối' },
              { value: OfferStatus.CANCELLED, label: 'Đã thu hồi' },
              { value: OfferStatus.EXPIRED, label: 'Đã quá hạn' }
            ]}
            icon={<Clock size={14} />}
          />

          {/* Reset Filters Button */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="tc-reset-btn px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            title="Đặt lại tất cả bộ lọc"
          >
            <RotateCcw size={14} />
            <span>Đặt lại</span>
          </button>
        </div>

        {/* Action Button: Tạo đề nghị mới */}
        <CustomButton
          onClick={() => router.push('/offers/create')}
          variant="primary"
          size="sm"
          icon={<Plus size={15} />}
          className="ml-auto font-bold sm:ml-0 shrink-0"
        >
          Tạo đề nghị mới
        </CustomButton>
      </div>

      {/* Table Container */}
      <CustomTableContainer
        pagination={{
          currentPage,
          totalPages: Math.ceil(total / pageSize) || 1,
          totalItems: total,
          pageSize,
          onPageChange: (p) => setCurrentPage(p)
        }}
        isLoading={isLoading}
        loadingMessage="Đang tải danh sách đề nghị nhận việc..."
        isEmpty={offers.length === 0}
        emptyTitle="Chưa có đề nghị nhận việc nào"
        emptyDescription="Hiện chưa có đề nghị nhận việc nào phù hợp với bộ lọc. Hãy tạo đề nghị đầu tiên để gửi đến ứng viên."
        emptyIcon={<FileText className="w-8 h-8 stroke-[1.5]" />}
      >
        <table className="w-full text-xs text-left border-collapse">
          <thead className="sticky top-0 z-10 border-b bg-[#f4f9ff]/95 backdrop-blur-md border-[#dce8f5] shadow-2xs">
            <tr className="text-[11px] font-bold text-[#1e3a5f] uppercase tracking-wider">
              <th className="px-4 py-3.5 whitespace-nowrap">Ứng viên</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Vị trí & Phòng ban</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Lương đề nghị</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Ngày bắt đầu / Hạn chót</th>
              <th className="px-4 py-3.5 text-left whitespace-nowrap">Trạng thái</th>
              <th className="px-5 py-3.5 text-center whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody
            className={`divide-y divide-[#dce8f5]/60 transition-opacity duration-200 ${
              isFetching ? 'opacity-50 pointer-events-none' : ''
            }`}
          >
            {offers.map((offer) => {
              const candidate = offer.candidateId
              const candidateUser = candidate?.userId
              const name = candidateUser?.name || candidate?.profileName || 'Ứng viên'
              const email = candidateUser?.email || ''

              const menuItems: CustomActionMenuItem[] = [
                {
                  id: 'view',
                  label: 'Xem chi tiết',
                  icon: <Eye className="w-4 h-4" />,
                  onClick: () => handleOpenDetail(offer)
                }
              ]

              if (offer.status !== OfferStatus.ACCEPTED && offer.status !== OfferStatus.DECLINED) {
                menuItems.push({
                  id: 'edit',
                  label: 'Chỉnh sửa đề nghị',
                  icon: <Edit3 className="w-4 h-4" />,
                  onClick: () => router.push(`/offers/${offer._id}/edit`)
                })
              }

              if (offer.status === OfferStatus.DRAFT) {
                menuItems.push({
                  id: 'send',
                  label: 'Gửi cho ứng viên',
                  icon: <Send className="w-4 h-4" />,
                  onClick: () => handleSendOffer(offer),
                  variant: 'primary'
                })
              }

              if (offer.status === OfferStatus.DRAFT || offer.status === OfferStatus.SENT) {
                menuItems.push({
                  id: 'withdraw',
                  label: 'Thu hồi đề nghị',
                  icon: <Ban className="w-4 h-4" />,
                  onClick: () => handleWithdrawOffer(offer),
                  variant: 'danger'
                })
              }

              return (
                <tr
                  key={offer._id}
                  className="transition-colors cursor-pointer hover:bg-[#eff8ff]/70 group"
                  onClick={() => handleOpenDetail(offer)}
                >
                  {/* Candidate Cell */}
                  <td className="px-4 py-3.5 max-w-[230px]">
                    <div className="flex items-center gap-3 min-w-0">
                      <CustomAvatar name={name} src={candidateUser?.avatar} />
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#0b1f3a] truncate" title={name}>
                          {name}
                        </p>
                        <p className="text-2xs text-[#5b728a] mt-0.5 truncate">{email || 'Chưa có email'}</p>
                      </div>
                    </div>
                  </td>

                  {/* Position & Department */}
                  <td className="px-4 py-3.5 max-w-[220px]">
                    <div className="text-[13px] font-semibold text-[#0b1f3a] flex items-center gap-1.5 min-w-0">
                      <Briefcase className="w-3.5 h-3.5 text-[#0052cc] shrink-0" />
                      <span className="truncate" title={offer.positionTitle}>{offer.positionTitle}</span>
                    </div>
                    <div className="text-2xs text-[#5b728a] flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3 h-3 text-[#5b728a]/80 shrink-0" />
                      <span className="truncate">{offer.departmentId?.name || 'Phòng ban'}</span>
                    </div>
                  </td>

                  {/* Salary */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="text-[13px] font-extrabold text-emerald-600 tabular-nums">
                      {Number(offer.salary || 0).toLocaleString('vi-VN')} {offer.currency}
                    </div>
                    <div className="text-2xs text-[#5b728a] mt-0.5">
                      Thử việc {offer.probationDurationMonths} tháng (
                      {offer.probationSalaryPercentage}%)
                    </div>
                  </td>

                  {/* Dates */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-1 text-xs font-medium text-[#1e3a5f] tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#0052cc] shrink-0" />
                      Bắt đầu: {new Date(offer.startDate).toLocaleDateString('vi-VN')}
                    </div>
                    <div className="text-2xs font-medium text-amber-600 mt-0.5 tabular-nums">
                      Hạn chót: {new Date(offer.expirationDate).toLocaleDateString('vi-VN')}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3.5 whitespace-nowrap">{getStatusBadge(offer.status)}</td>

                  {/* Actions */}
                  <td className="px-5 py-3.5 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <CustomActionMenu items={menuItems} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </CustomTableContainer>

      {/* Modals */}
      <OfferDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false)
          setSelectedOfferForDetail(null)
        }}
        offer={selectedOfferForDetail}
        onOfferUpdated={refetchOffers}
      />
    </div>
  )
}
