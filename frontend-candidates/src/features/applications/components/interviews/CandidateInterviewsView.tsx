'use client'

import { useState, useEffect } from 'react'
import { Loader2, Inbox, Search } from 'lucide-react'
import { CandidateInterviewItem } from '../../types/application.types'
import { candidateInterviewsApi } from '../../services/candidate-interviews.api'
import { UpcomingInterviewBanner } from './UpcomingInterviewBanner'
import { CandidateInterviewCardItem } from './CandidateInterviewCardItem'

export function CandidateInterviewsView() {
  const [interviews, setInterviews] = useState<CandidateInterviewItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  const fetchInterviews = async () => {
    setIsLoading(true)
    try {
      const data = await candidateInterviewsApi.getMyInterviews()
      setInterviews(data || [])
    } catch (err) {
      console.error('Lỗi khi lấy lịch phỏng vấn:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchInterviews()
  }, [])

  // Find the next upcoming scheduled/confirmed interview
  const upcomingInterview = interviews.find(
    (item) =>
      (item.status === 'SCHEDULED' || item.status === 'UPCOMING' || item.status === 'IN_PROGRESS') &&
      item.confirmationStatus !== 'CANCELLED' &&
      item.confirmationStatus !== 'REJECTED'
  )

  // Filter interviews by status and search query
  const filteredInterviews = interviews.filter((item) => {
    if (statusFilter !== 'ALL' && item.status !== statusFilter) {
      return false
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      const jobTitle = item.jobDescriptionId?.title?.toLowerCase() || ''
      const deptName =
        typeof item.jobDescriptionId?.departmentId === 'object'
          ? item.jobDescriptionId?.departmentId?.name?.toLowerCase() || ''
          : ''
      return jobTitle.includes(query) || deptName.includes(query)
    }
    return true
  })

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#c7e2fb] text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#0052cc] mb-2.5 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4] animate-pulse" />
          ĐIỀU PHỐI PHỎNG VẤN
        </span>
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl text-[#0b1f3a]">
          Lịch phỏng vấn của tôi
        </h1>
        <p className="mt-1 text-xs font-medium sm:text-sm text-[#3b526b]">
          Theo dõi và tham gia các buổi phỏng vấn tuyển dụng đã được lên lịch
        </p>
      </div>

      {/* Featured Top Card: Upcoming Interview Banner */}
      {!isLoading && upcomingInterview && (
        <UpcomingInterviewBanner
          interview={upcomingInterview}
          onStatusUpdated={fetchInterviews}
        />
      )}

      {/* Section Header & Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Tất cả lịch phỏng vấn</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
              {filteredInterviews.length}
            </span>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-auto sm:min-w-[260px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5b728a]" size={15} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm vị trí..."
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#c7dcf0] rounded-2xl text-xs font-medium text-[#0b1f3a] placeholder-[#5b728a] focus:outline-none focus:ring-4 focus:ring-cyan-500/12 focus:border-[#0284c7] transition-all"
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-4 gap-1.5 sm:flex sm:items-center sm:gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`w-full sm:w-auto px-1 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer text-center flex items-center justify-center ${
              statusFilter === 'ALL'
                ? 'tc-btn-primary text-white'
                : 'bg-white border border-[#dce8f5] text-[#3b526b] hover:bg-[#f5f9fe]'
            }`}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('SCHEDULED')}
            className={`w-full sm:w-auto px-1 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer text-center flex items-center justify-center ${
              statusFilter === 'SCHEDULED'
                ? 'bg-[#0284c7] text-white shadow-xs'
                : 'bg-white border border-[#dce8f5] text-[#3b526b] hover:bg-[#f5f9fe]'
            }`}
          >
            Đã lên lịch
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('COMPLETED')}
            className={`w-full sm:w-auto px-1 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer text-center flex items-center justify-center ${
              statusFilter === 'COMPLETED'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white border border-[#dce8f5] text-[#3b526b] hover:bg-[#f5f9fe]'
            }`}
          >
            Hoàn thành
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('CANCELLED')}
            className={`w-full sm:w-auto px-1 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer text-center flex items-center justify-center ${
              statusFilter === 'CANCELLED'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-white border border-[#dce8f5] text-[#3b526b] hover:bg-[#f5f9fe]'
            }`}
          >
            Đã hủy
          </button>
        </div>
      </div>

      {/* Main Interviews List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-[#dce8f5] shadow-2xs text-[#5b728a] rounded-[26px]">
          <Loader2 size={32} className="mb-3 text-[#0284c7] animate-spin" />
          <p className="text-xs font-bold">Đang tải lịch phỏng vấn...</p>
        </div>
      ) : filteredInterviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 py-16 space-y-3 text-center bg-white border border-[#dce8f5] shadow-2xs rounded-[26px]">
          <div className="flex items-center justify-center mb-1 w-14 h-14 rounded-2xl bg-[#eff8ff] border border-[#c7e2fb] text-[#0052cc]">
            <Inbox size={28} />
          </div>
          <h3 className="text-base font-extrabold text-[#0b1f3a]">Không tìm thấy lịch phỏng vấn nào</h3>
          <p className="max-w-sm text-xs text-slate-500">
            {statusFilter !== 'ALL'
              ? 'Không có lịch phỏng vấn ở trạng thái này.'
              : 'Bạn chưa có lịch phỏng vấn nào được xếp trong hệ thống.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInterviews.map((item) => (
            <CandidateInterviewCardItem
              key={item._id}
              interview={item}
              onStatusUpdated={fetchInterviews}
            />
          ))}
        </div>
      )}
    </div>
  )
}
