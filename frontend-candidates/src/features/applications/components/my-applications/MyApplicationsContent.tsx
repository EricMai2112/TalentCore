'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2, Inbox } from 'lucide-react'
import { CandidateApplicationItem, ApplicationStats } from '../../types/application.types'
import { candidateApplicationsApi } from '../../services/candidate-applications.api'
import { ApplicationCardItem } from './ApplicationCardItem'
import { ApplicationStatsCards } from './ApplicationStatsCards'
import { InvitationHeroBanner } from './InvitationHeroBanner'

interface MyApplicationsContentProps {
  onStatsLoaded?: (stats: ApplicationStats) => void
}

export function MyApplicationsContent({ onStatsLoaded }: MyApplicationsContentProps) {
  const [applications, setApplications] = useState<CandidateApplicationItem[]>([])
  const [stats, setStats] = useState<ApplicationStats>({
    totalApplied: 0,
    processingCount: 0,
    interviewCount: 0,
    offerCount: 0
  })
  const [isLoading, setIsLoading] = useState(true)

  const fetchApplications = async () => {
    setIsLoading(true)
    try {
      const data = await candidateApplicationsApi.getMyApplications()
      setApplications(data.applications || [])
      const retrievedStats = data.stats || {
        totalApplied: 0,
        processingCount: 0,
        interviewCount: 0,
        offerCount: 0
      }
      setStats(retrievedStats)
      if (onStatsLoaded) onStatsLoaded(retrievedStats)
    } catch (err) {
      console.error('Lỗi khi lấy đơn ứng tuyển của tôi:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Title & Subtitle */}
      <div>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#c7e2fb] text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#0052cc] mb-2.5 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4] animate-pulse" />
          THEO DÕI HỒ SƠ REALTIME
        </span>
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl text-[#0b1f3a]">
          Ứng tuyển của tôi
        </h1>
        <p className="mt-1 text-xs font-medium sm:text-sm text-[#3b526b]">
          Theo dõi tiến trình xét duyệt hồ sơ của bạn qua từng giai đoạn tuyển dụng
        </p>
      </div>

      {/* Hero Banner: Lời mời cơ hội việc làm từ HR (Candidate Rediscovery) */}
      <InvitationHeroBanner onApplicationCreated={fetchApplications} />

      {/* 4 Overview Stats Cards */}
      {!isLoading && <ApplicationStatsCards stats={stats} />}

      {/* Application Cards List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-[#dce8f5] shadow-2xs text-[#5b728a] rounded-[26px]">
          <Loader2 size={32} className="mb-3 text-[#0284c7] animate-spin" />
          <p className="text-xs font-bold">Đang tải danh sách ứng tuyển...</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 py-20 space-y-3 text-center bg-white border border-[#dce8f5] shadow-2xs rounded-[26px]">
          <div className="flex items-center justify-center mb-1 w-14 h-14 rounded-2xl bg-[#eff8ff] border border-[#c7e2fb] text-[#0052cc]">
            <Inbox size={28} />
          </div>
          <h3 className="text-base font-extrabold text-[#0b1f3a]">Bạn chưa ứng tuyển vị trí nào</h3>
          <p className="max-w-sm text-xs text-[#3b526b]">
            Khám phá các cơ hội việc làm hấp dẫn tại TalentCore và gửi hồ sơ ứng tuyển ngay hôm nay.
          </p>
          <Link
            href="/jobs"
            className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 tc-btn-primary text-white text-xs font-extrabold rounded-2xl"
          >
            <span>Xem danh sách việc làm</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((app) => (
            <ApplicationCardItem key={app._id} app={app} />
          ))}
        </div>
      )}
    </div>
  )
}
