'use client';

import React from 'react';
import { List, Calendar as CalendarIcon, Building2, Briefcase, Filter, Search, RotateCcw } from 'lucide-react';
import { CustomSelect, CustomInput } from '@/src/components/common';
import { Department } from '@/src/features/departments/types/department.types';
import { InterviewStatus } from '../types/interview.types';

interface InterviewsFilterToolbarProps {
  viewMode: 'list' | 'calendar';
  setViewMode: (mode: 'list' | 'calendar') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  departmentFilter: string;
  setDepartmentFilter: (val: string) => void;
  positionFilter: string;
  setPositionFilter: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  departments: Department[];
  availablePositions: string[];
  isDeptManager: boolean;
  isEmployee: boolean;
  onResetFilters: () => void;
}

export default function InterviewsFilterToolbar({
  viewMode,
  setViewMode,
  searchQuery,
  setSearchQuery,
  departmentFilter,
  setDepartmentFilter,
  positionFilter,
  setPositionFilter,
  statusFilter,
  setStatusFilter,
  departments,
  availablePositions,
  isDeptManager,
  isEmployee,
  onResetFilters,
}: InterviewsFilterToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      {/* Left: Filter Controls Group */}
      <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
        {/* Search Input for Candidate & Position & Interviewer */}
        <div className="w-full sm:w-56 lg:w-60">
          <CustomInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm ứng viên, interviewer..."
            icon={<Search size={15} />}
            className="!py-1.5 !rounded-xl text-xs"
          />
        </div>

        {/* 1. Department Filter */}
        <CustomSelect
          value={departmentFilter}
          onChange={(val) => {
            setDepartmentFilter(val);
            setPositionFilter('ALL');
          }}
          isLocked={isDeptManager || isEmployee}
          disabled={isDeptManager || isEmployee}
          icon={<Building2 size={14} />}
          size="sm"
          className="w-full sm:w-44"
          placeholder="Tất cả phòng ban"
          options={[
            ...(!isDeptManager && !isEmployee ? [{ value: 'ALL', label: 'Tất cả phòng ban' }] : []),
            ...departments.map((dept) => ({
              value: dept._id,
              label: dept.name,
            })),
          ]}
        />

        {/* 2. Position Filter */}
        <CustomSelect
          value={positionFilter}
          onChange={(val) => setPositionFilter(val)}
          icon={<Briefcase size={14} />}
          size="sm"
          className="w-full sm:w-44"
          placeholder="Tất cả vị trí"
          options={[
            { value: 'ALL', label: 'Tất cả vị trí' },
            ...availablePositions.map((pos) => ({
              value: pos,
              label: pos,
            })),
          ]}
        />

        {/* 3. Status Filter */}
        <CustomSelect
          value={statusFilter}
          onChange={(val) => setStatusFilter(val)}
          icon={<Filter size={14} />}
          size="sm"
          className="w-full sm:w-44"
          placeholder="Tất cả trạng thái"
          options={[
            { value: 'ALL', label: 'Tất cả trạng thái' },
            { value: 'WAITING_DEPT_SCHEDULE', label: 'Chờ Trưởng phòng lên lịch' },
            { value: 'WAITING_HR_APPROVAL', label: 'Chờ HR duyệt' },
            { value: 'SCHEDULED', label: 'Chờ ứng viên xác nhận' },
            { value: 'CONFIRMED', label: 'Đã lên lịch' },
            { value: 'COMPLETED', label: 'Đã kết thúc' },
            { value: 'CANCELLED', label: 'Đã hủy / Từ chối' },
          ]}
        />

        {/* Reset Filters Button */}
        <button
          type="button"
          onClick={onResetFilters}
          className="px-3 py-1.5 rounded-xl border border-[#dce8f5] bg-white/85 hover:bg-white text-[#1e3a5f] hover:text-[#0052cc] hover:border-[#93c5fd] text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer shrink-0 whitespace-nowrap"
          title="Đặt lại tất cả bộ lọc"
        >
          <RotateCcw size={13} className="text-[#0052cc]" />
          <span>Đặt lại</span>
        </button>
      </div>

      {/* Right: View Mode Toggle Pill (Aligned Far Right) */}
      <div className="tc-segmented-control shrink-0 ml-auto">
        <button
          type="button"
          onClick={() => setViewMode('list')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'list'
              ? 'tc-brand-gradient text-white shadow-xs'
              : 'text-[#1e3a5f] hover:text-[#0052cc] hover:bg-white/75'
          }`}
        >
          <List size={14} />
          <span>Danh sách</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('calendar')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'calendar'
              ? 'tc-brand-gradient text-white shadow-xs'
              : 'text-[#1e3a5f] hover:text-[#0052cc] hover:bg-white/75'
          }`}
        >
          <CalendarIcon size={14} />
          <span>Lịch</span>
        </button>
      </div>
    </div>
  );
}

