'use client'

import React from 'react'
import { Loader2, Table as TableIcon } from 'lucide-react'
import CustomPagination from './CustomPagination'

export interface CustomTableContainerProps {
  children: React.ReactNode
  pagination?: {
    currentPage: number
    totalPages: number
    totalItems: number
    pageSize: number
    onPageChange: (page: number) => void
  }
  isLoading?: boolean
  loadingMessage?: string
  isEmpty?: boolean
  emptyIcon?: React.ReactNode
  emptyTitle?: string
  emptyDescription?: string
  heightClass?: string
  maxHeightClass?: string
  className?: string
}

export default function CustomTableContainer({
  children,
  pagination,
  isLoading = false,
  loadingMessage = 'Đang tải dữ liệu...',
  isEmpty = false,
  emptyIcon,
  emptyTitle = 'Không tìm thấy dữ liệu',
  emptyDescription = 'Không có kết quả nào phù hợp với điều kiện tìm kiếm.',
  heightClass = 'h-[calc(100vh-250px)] min-h-[380px]',
  maxHeightClass,
  className = ''
}: CustomTableContainerProps) {
  const containerHeightClass =
    heightClass || maxHeightClass || 'h-[calc(100vh-240px)] min-h-[380px]'

  return (
    <div
      className={`overflow-hidden bg-white/68 border border-white/85 shadow-[0_14px_36px_-10px_rgba(11,31,58,0.08)] rounded-3xl transition-all duration-300 backdrop-blur-md flex flex-col ${containerHeightClass} ${className}`}
    >
      {/* Loading Overlay State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-[#5b728a] space-y-3 bg-white/45 backdrop-blur-xs flex-1 min-h-[300px]">
          <Loader2 size={36} className="text-[#0052cc] animate-spin" />
          <p className="text-xs font-semibold text-[#3b526b]">{loadingMessage}</p>
        </div>
      ) : isEmpty ? (
        /* Empty Data State */
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center text-[#5b728a] bg-white/45 flex-1 min-h-[300px] space-y-3">
          <div className="flex items-center justify-center w-16 h-16 border rounded-full bg-sky-50/80 text-[#0284c7] border-[#dce8f5] shadow-2xs">
            {emptyIcon || <TableIcon className="w-8 h-8 stroke-[1.5]" />}
          </div>
          <div className="max-w-sm space-y-1">
            <h3 className="text-sm font-bold text-[#0b1f3a]">{emptyTitle}</h3>
            <p className="text-xs leading-relaxed text-[#5b728a]">{emptyDescription}</p>
          </div>
        </div>
      ) : (
        /* Table Content Area with Internal Scroll */
        <div className="flex-1 overflow-y-auto overflow-x-auto min-h-0">
          {children}
        </div>
      )}

      {/* Pinned Pagination Footer */}
      {pagination && !isLoading && !isEmpty && (
        <div className="sticky bottom-0 z-10 border-t bg-white/70 backdrop-blur-lg border-white/75 shrink-0">
          <CustomPagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalItems}
            pageSize={pagination.pageSize}
            onPageChange={pagination.onPageChange}
          />
        </div>
      )}
    </div>
  )
}
