"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  CalendarCheck2,
  CalendarPlus,
  CheckCircle2,
  Eye,
  FileText,
  Users,
  XCircle,
} from "lucide-react";
import { PipelineStage } from "@/src/features/job-description/types/job-description.types";
import {
  CustomActionMenu,
  CustomAvatar,
  CustomTableContainer,
} from "@/src/components/common";
import { CandidateAiScoreBadge } from "@/src/features/candidates/components/CandidateAiScoreBadge";
import KanbanStageSelectPill from "./KanbanStageSelectPill";
import { KanbanApplication } from "../types/kanban.types";
import {
  formatFullAppliedDate,
  getCandidateDisplayInfo,
  getCriteriaSummary,
  getStageRoleFlags,
  resolveEffectiveStage,
  resolveEffectiveStageIndex,
  sortKanbanApplications,
} from "../utils/kanban.utils";

type SortField = "aiScore" | "criteria" | "appliedAt" | "stage";
type SortOrder = "asc" | "desc";

interface KanbanTableViewProps {
  applications: KanbanApplication[];
  stages: PipelineStage[];
  applicationsByStage: Map<string, KanbanApplication[]>;
  selectedStageFilter: string;
  onSelectCandidate: (app: KanbanApplication) => void;
  onMoveStage: (appId: string, targetStageId: string) => void;
  onRejectCandidate: (app: KanbanApplication) => void;
  onCreateOffer: (app: KanbanApplication) => void;
  onCreateInterview: (app: KanbanApplication) => void;
}

const PAGE_SIZE = 10;

export default function KanbanTableView({
  applications,
  stages,
  applicationsByStage,
  selectedStageFilter,
  onSelectCandidate,
  onMoveStage,
  onRejectCandidate,
  onCreateOffer,
  onCreateInterview,
}: KanbanTableViewProps) {
  const [sortField, setSortField] = useState<SortField>("aiScore");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const handleToggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder(field === "stage" ? "asc" : "desc");
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown size={13} className="text-slate-400 shrink-0" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp size={13} className="text-[#0052cc] shrink-0" />
    ) : (
      <ArrowDown size={13} className="text-[#0052cc] shrink-0" />
    );
  };

  // Filter by selected stage (from header CustomSelect) and sort
  const displayedApplications = useMemo(() => {
    const baseList =
      selectedStageFilter === "all"
        ? [...applications]
        : [...(applicationsByStage.get(selectedStageFilter) || [])];

    const multiplier = sortOrder === "asc" ? 1 : -1;

    baseList.sort((a, b) => {
      let diff = 0;

      if (sortField === "aiScore") {
        const scoreA =
          a.aiFitScore !== null && a.aiFitScore !== undefined ? a.aiFitScore : -1;
        const scoreB =
          b.aiFitScore !== null && b.aiFitScore !== undefined ? b.aiFitScore : -1;
        diff = scoreA - scoreB;
      } else if (sortField === "criteria") {
        const critA = getCriteriaSummary(a);
        const critB = getCriteriaSummary(b);
        const ratioA = critA.total > 0 ? critA.passed / critA.total : -1;
        const ratioB = critB.total > 0 ? critB.passed / critB.total : -1;
        diff = ratioA - ratioB;
        if (diff === 0) diff = critA.passed - critB.passed;
      } else if (sortField === "appliedAt") {
        const timeA = new Date(a.appliedAt || 0).getTime();
        const timeB = new Date(b.appliedAt || 0).getTime();
        diff = timeA - timeB;
      } else if (sortField === "stage") {
        const idxA = resolveEffectiveStageIndex(a, stages);
        const idxB = resolveEffectiveStageIndex(b, stages);
        diff = idxA - idxB;
      }

      if (diff !== 0) {
        return diff * multiplier;
      }

      return sortKanbanApplications(a, b);
    });

    return baseList;
  }, [applications, applicationsByStage, selectedStageFilter, sortField, sortOrder, stages]);

  const totalPages = Math.max(1, Math.ceil(displayedApplications.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedApplications = useMemo(() => {
    const start = (safeCurrentPage - 1) * PAGE_SIZE;
    return displayedApplications.slice(start, start + PAGE_SIZE);
  }, [displayedApplications, safeCurrentPage]);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <CustomTableContainer
        pagination={{
          currentPage: safeCurrentPage,
          totalPages,
          totalItems: displayedApplications.length,
          pageSize: PAGE_SIZE,
          onPageChange: setCurrentPage,
        }}
        isEmpty={displayedApplications.length === 0}
        emptyTitle="Chưa có ứng viên nào"
        emptyDescription="Không tìm thấy hồ sơ phù hợp với bộ lọc hoặc giai đoạn đang chọn."
        emptyIcon={<Users className="w-8 h-8 stroke-[1.5]" />}
        heightClass="flex-1 min-h-0"
      >
        <table className="w-full text-xs text-left border-collapse min-w-[900px]">
          <thead className="sticky top-0 z-10 border-b shadow-2xs bg-[#f4f9ff]/95 backdrop-blur-md border-[#dce8f5]">
            <tr className="text-[11px] font-bold text-[#1e3a5f] uppercase tracking-wider">
              <th className="px-5 py-3.5 whitespace-nowrap">Ứng viên</th>
              <th className="px-4 py-3.5 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleToggleSort("aiScore")}
                  className="inline-flex items-center gap-1 hover:text-[#0052cc] transition-colors cursor-pointer uppercase"
                >
                  <span>Điểm AI</span>
                  {renderSortIcon("aiScore")}
                </button>
              </th>
              <th className="px-4 py-3.5 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleToggleSort("criteria")}
                  className="inline-flex items-center gap-1 hover:text-[#0052cc] transition-colors cursor-pointer uppercase"
                >
                  <span>Tiêu chí đạt</span>
                  {renderSortIcon("criteria")}
                </button>
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleToggleSort("appliedAt")}
                  className="inline-flex items-center gap-1 hover:text-[#0052cc] transition-colors cursor-pointer uppercase"
                >
                  <span>Ngày ứng tuyển</span>
                  {renderSortIcon("appliedAt")}
                </button>
              </th>
              <th className="px-4 py-3.5 min-w-[175px] whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleToggleSort("stage")}
                  className="inline-flex items-center gap-1 hover:text-[#0052cc] transition-colors cursor-pointer uppercase"
                >
                  <span>Giai đoạn</span>
                  {renderSortIcon("stage")}
                </button>
              </th>
              <th className="px-5 py-3.5 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200/40">
            {paginatedApplications.map((app, idx) => {
              const { name, email, avatarUrl, jobTitle } =
                getCandidateDisplayInfo(app);
              const { total: totalCriteria, passed: passedCriteria, isMissingMandatory } =
                getCriteriaSummary(app);
              const effectiveStage = resolveEffectiveStage(app, stages);

              const {
                isRejected,
                isInterviewCancelled,
                isHired,
                isOfferStage,
                isDeptReviewStage,
                hasScheduledInterview,
                hasOfferSent,
              } = getStageRoleFlags(app, stages, effectiveStage);

              const stageColor =
                isRejected || isInterviewCancelled
                  ? "#f43f5e"
                  : effectiveStage?.color || "#0052cc";
              const isStageLocked = isRejected || isInterviewCancelled;

              return (
                <tr
                  key={app._id}
                  onClick={() => onSelectCandidate(app)}
                  className={`transition-all duration-150 group cursor-pointer border-b border-slate-200/40 ${
                    isStageLocked
                      ? "bg-slate-100/50 hover:bg-slate-100/80"
                      : idx % 2 === 0
                      ? "hover:bg-white/65"
                      : "bg-white/20 hover:bg-white/70"
                  }`}
                >
                  {/* Candidate Column */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <CustomAvatar name={name} src={avatarUrl} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[13px] font-bold truncate transition-colors ${
                              isStageLocked
                                ? "text-slate-500 line-through decoration-slate-400"
                                : "text-[#0b1f3a] group-hover:text-[#0052cc]"
                            }`}
                            title={name}
                          >
                            {name}
                          </span>
                          {isInterviewCancelled ? (
                            <span
                              className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200/90 text-[10px] font-extrabold shrink-0"
                              title={
                                app.interviewCancelReason
                                  ? `Lý do hủy lịch: ${app.interviewCancelReason}`
                                  : "Lịch phỏng vấn đã bị hủy"
                              }
                            >
                              Đã hủy lịch
                            </span>
                          ) : isRejected ? (
                            <span
                              className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 border border-rose-200 text-[10px] font-extrabold shrink-0"
                              title={
                                app.rejectReason
                                  ? `Lý do từ chối: ${app.rejectReason}`
                                  : "Hồ sơ đã bị từ chối"
                              }
                            >
                              Đã từ chối
                            </span>
                          ) : null}
                        </div>
                        <p
                          className="text-[11px] font-medium text-slate-400 truncate mt-0.5"
                          title={email || jobTitle}
                        >
                          {email || jobTitle}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* AI Score Column */}
                  <td className="px-4 py-3.5 text-center">
                    <CandidateAiScoreBadge
                      score={app.aiFitScore ?? app.aiEvaluation?.aiFitScore}
                    />
                  </td>

                  {/* Criteria Passed Column */}
                  <td className="px-4 py-3.5 text-center">
                    <div className="inline-flex items-center justify-center gap-1.5">
                      {totalCriteria > 0 ? (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/90 shadow-2xs"
                          title={`${passedCriteria}/${totalCriteria} tiêu chí đạt yêu cầu`}
                        >
                          <CheckCircle2
                            size={12}
                            className="text-emerald-600 shrink-0"
                            strokeWidth={2.2}
                          />
                          <span>
                            {passedCriteria}/{totalCriteria} tiêu chí đạt
                          </span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          Chưa đánh giá
                        </span>
                      )}

                      {isMissingMandatory && (
                        <span
                          className="p-1 bg-rose-50 border border-rose-200/90 rounded-lg text-rose-600 inline-flex items-center justify-center shadow-2xs"
                          title="Thiếu tiêu chí Bắt buộc"
                        >
                          <AlertTriangle size={12} />
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Applied Date Column */}
                  <td className="px-4 py-3.5">
                    <div className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
                      <Calendar size={13} className="text-slate-400 shrink-0" />
                      <span>{formatFullAppliedDate(app.appliedAt)}</span>
                    </div>
                  </td>

                  {/* Stage Interactive Pill */}
                  <td
                    className="px-4 py-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <KanbanStageSelectPill
                      stages={stages}
                      currentStage={effectiveStage}
                      accentColor={stageColor}
                      disabled={isStageLocked}
                      disabledTitle={
                        isInterviewCancelled
                          ? "Không thể chuyển giai đoạn khi lịch phỏng vấn đã bị hủy"
                          : "Không thể chuyển giai đoạn hồ sơ đã từ chối"
                      }
                      onSelectStage={(targetStageId) =>
                        onMoveStage(app._id, targetStageId)
                      }
                    />
                  </td>

                  {/* Quick Actions Column */}
                  <td
                    className="px-5 py-3.5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-2">
                      {isDeptReviewStage && !isRejected && !isHired && (
                        hasScheduledInterview ? (
                          <span className="px-2.5 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-300/80 font-bold text-[11px] inline-flex items-center gap-1 shrink-0">
                            <CalendarCheck2 size={13} className="text-sky-600" />
                            <span>Đã lên lịch</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onCreateInterview(app)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#eff8ff] hover:bg-[#e0f2fe] text-[#0052cc] border border-[#c3daf2] font-bold text-[11px] inline-flex items-center gap-1 transition-colors shadow-2xs cursor-pointer shrink-0"
                            title="Tạo Lịch Phỏng Vấn"
                          >
                            <CalendarPlus size={13} className="text-[#0052cc]" />
                            <span>Tạo lịch PV</span>
                          </button>
                        )
                      )}

                      {isOfferStage && !isRejected && !isHired && (
                        hasOfferSent ? (
                          <span className="px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-300/80 font-bold text-[11px] inline-flex items-center gap-1 shrink-0">
                            <CheckCircle2 size={13} className="text-amber-600" />
                            <span>Đã gửi Offer</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onCreateOffer(app)}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/90 font-bold text-[11px] inline-flex items-center gap-1 transition-colors shadow-2xs cursor-pointer shrink-0"
                            title="Soạn Đề Nghị Nhận Việc (Offer)"
                          >
                            <FileText size={13} className="text-emerald-600" />
                            <span>Soạn Offer</span>
                          </button>
                        )
                      )}

                      <CustomActionMenu
                        menuWidthClass="min-w-[185px]"
                        items={[
                          {
                            id: "view_detail",
                            label: "Xem chi tiết",
                            icon: <Eye size={14} />,
                            variant: "primary",
                            onClick: () => onSelectCandidate(app),
                          },
                          {
                            id: "reject_candidate",
                            label: "Từ chối ứng viên",
                            icon: <XCircle size={14} />,
                            variant: "danger",
                            hidden: isStageLocked,
                            onClick: () => onRejectCandidate(app),
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CustomTableContainer>
    </div>
  );
}
