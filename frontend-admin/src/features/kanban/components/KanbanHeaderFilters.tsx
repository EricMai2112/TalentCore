'use client'

import React from 'react'
import { Building2, Briefcase, Filter, Layers, RotateCcw, UserX, Columns3, Table2 } from 'lucide-react'
import { CustomSelect } from '@/src/components/common'
import { KanbanViewMode } from '../utils/kanban.utils'
import {
  Department,
  JobDescription,
  JobStatus,
  PipelineStage
} from '@/src/features/job-description/types/job-description.types'
import { UserRole } from '@/src/features/users/types/user.types'
import { useAuth } from '@/src/providers/AuthProvider'

interface KanbanHeaderFiltersProps {
  totalCount: number
  departments: Department[]
  jobs: JobDescription[]
  selectedDepartmentId: string
  selectedJobId: string
  searchQuery: string
  scoreFilter: string
  stages?: PipelineStage[]
  selectedStageId?: string
  showRejected?: boolean
  viewMode?: KanbanViewMode
  onDepartmentChange: (deptId: string) => void
  onJobChange: (jobId: string) => void
  onSearchChange: (query: string) => void
  onScoreFilterChange: (score: string) => void
  onStageFilterChange?: (stageId: string) => void
  onShowRejectedChange?: (show: boolean) => void
  onViewModeChange?: (mode: KanbanViewMode) => void
  onResetFilters?: () => void
  rightSection?: React.ReactNode
}

export default function KanbanHeaderFilters({
  totalCount,
  departments,
  jobs,
  selectedDepartmentId,
  selectedJobId,
  searchQuery,
  scoreFilter,
  stages = [],
  selectedStageId = 'all',
  showRejected = false,
  viewMode = 'kanban',
  onDepartmentChange,
  onJobChange,
  onSearchChange,
  onScoreFilterChange,
  onStageFilterChange,
  onShowRejectedChange,
  onViewModeChange,
  onResetFilters,
  rightSection
}: KanbanHeaderFiltersProps) {
  const { user } = useAuth()
  const isDeptManager = user?.role === UserRole.DEPARTMENT_MANAGER

  // Filter jobs strictly based on selected department AND status === JD_CREATED
  const filteredJobs = selectedDepartmentId
    ? jobs.filter((j) => {
        const dId = typeof j.departmentId === 'object' ? j.departmentId?._id : j.departmentId
        return dId === selectedDepartmentId && j.status === JobStatus.JD_CREATED
      })
    : []

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
        {/* 1. Department Filter */}
        <CustomSelect
          value={selectedDepartmentId}
          onChange={(val) => onDepartmentChange(val)}
          isLocked={isDeptManager}
          disabled={isDeptManager}
          icon={<Building2 size={14} />}
          size="sm"
          className="w-full sm:w-auto"
          placeholder="Tất cả phòng ban"
          options={[
            ...(!isDeptManager ? [{ value: '', label: 'Tất cả phòng ban' }] : []),
            ...departments.map((dept) => ({
              value: dept._id,
              label: dept.name
            }))
          ]}
        />

        {/* 2. Job Position Dropdown */}
        <CustomSelect
          value={selectedJobId}
          onChange={(val) => onJobChange(val)}
          disabled={!selectedDepartmentId || filteredJobs.length === 0}
          icon={<Briefcase size={14} />}
          size="sm"
          className="w-full sm:w-auto"
          placeholder={
            !selectedDepartmentId
              ? 'Chọn phòng ban trước'
              : filteredJobs.length === 0
                ? 'Không có vị trí tuyển dụng'
                : 'Tất cả vị trí'
          }
          options={filteredJobs.map((job) => ({
            value: job._id,
            label: job.title
          }))}
        />

        {/* 3. AI Score Threshold Filter */}
        <CustomSelect
          value={scoreFilter}
          onChange={(val) => onScoreFilterChange(val)}
          icon={<Filter size={14} />}
          size="sm"
          className="w-full sm:w-auto"
          placeholder="Tất cả điểm AI"
          options={[
            { value: 'all', label: 'Tất cả điểm AI' },
            { value: '80', label: '≥ 80% (Xuất sắc)' },
            { value: '70', label: '≥ 70% (Tốt)' },
            { value: '50', label: '≥ 50% (Đạt)' }
          ]}
        />

        {/* 4. Pipeline Stage Filter (Table View Only — Hidden in Kanban Mode) */}
        {viewMode === 'table' && onStageFilterChange && (
          <CustomSelect
            value={selectedStageId}
            onChange={(val) => onStageFilterChange(val)}
            disabled={stages.length === 0}
            icon={<Layers size={14} />}
            size="sm"
            className="w-full sm:w-auto"
            placeholder="Tất cả giai đoạn"
            options={[
              { value: 'all', label: 'Tất cả giai đoạn' },
              ...stages.map((stage) => ({
                value: stage._id || stage.name,
                label: stage.name
              }))
            ]}
          />
        )}

        {/* 5. Show Rejected Filter Toggle */}
        {onShowRejectedChange && (
          <button
            type="button"
            onClick={() => onShowRejectedChange(!showRejected)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
              showRejected
                ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-xs'
                : 'bg-white/85 border-[#dce8f5] hover:bg-white hover:border-[#93c5fd] text-[#1e3a5f] shadow-2xs'
            }`}
            title="Bật/Tắt hiển thị hồ sơ đã từ chối"
          >
            <UserX size={14} className={showRejected ? 'text-rose-500' : 'text-[#5b728a]'} />
            <span>{showRejected ? 'Đang hiện đơn từ chối' : 'Hiện đơn từ chối'}</span>
          </button>
        )}

        {/* Reset Filters Button */}
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-3 py-1.5 rounded-xl border border-[#dce8f5] bg-white/85 hover:bg-white text-[#1e3a5f] hover:text-[#0052cc] hover:border-[#93c5fd] text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer shrink-0 whitespace-nowrap"
            title="Đặt lại tất cả bộ lọc"
          >
            <RotateCcw size={13} className="text-[#0052cc]" />
            <span>Đặt lại</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0 ml-auto pl-2">
        {rightSection && <div className="flex items-center shrink-0">{rightSection}</div>}

        {onViewModeChange && (
          <div
            role="tablist"
            aria-label="Chế độ hiển thị quy trình tuyển dụng"
            className="tc-segmented-control shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'kanban'}
              onClick={() => onViewModeChange('kanban')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'kanban'
                  ? 'tc-brand-gradient text-white shadow-xs'
                  : 'text-[#1e3a5f] hover:text-[#0052cc] hover:bg-white/75'
              }`}
              title="Xem dạng bảng Kanban"
            >
              <Columns3 size={14} />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'table'}
              onClick={() => onViewModeChange('table')}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'tc-brand-gradient text-white shadow-xs'
                  : 'text-[#1e3a5f] hover:text-[#0052cc] hover:bg-white/75'
              }`}
              title="Xem dạng bảng danh sách"
            >
              <Table2 size={14} />
              <span>Bảng</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
