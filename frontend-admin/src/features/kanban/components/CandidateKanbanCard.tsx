"use client";

import { useMemo } from "react";

import { Calendar, AlertTriangle, Briefcase, ChevronLeft, ChevronRight, CheckCircle2, UserX, FileText, CalendarPlus, CalendarCheck2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { KanbanApplication } from "../types/kanban.types";
import { PipelineStage } from "@/src/features/job-description/types/job-description.types";
import { CustomSelect } from "@/src/components/common";
import {
  formatShortAppliedDate,
  getCandidateDisplayInfo,
  getCriteriaSummary,
  getStageRoleFlags,
} from "../utils/kanban.utils";

interface CandidateKanbanCardProps {
  application: KanbanApplication;
  stages?: PipelineStage[];
  currentColumnStage?: PipelineStage;
  stageColor?: string;
  onSelect?: (app: KanbanApplication) => void;
  onMoveStage?: (appId: string, targetStageId: string) => void;
  onRejectCandidate?: (app: KanbanApplication) => void;
  onCreateOffer?: (app: KanbanApplication) => void;
  onCreateInterview?: (app: KanbanApplication) => void;
  isOverlay?: boolean;
}

export default function CandidateKanbanCard({
  application,
  stages = [],
  currentColumnStage,
  stageColor,
  onSelect,
  onMoveStage,
  onRejectCandidate,
  onCreateOffer,
  onCreateInterview,
  isOverlay = false,
}: CandidateKanbanCardProps) {
  const {
    isRejected,
    isInterviewCancelled,
    isHired,
    isOfferStage,
    isDeptReviewStage,
    hasScheduledInterview,
    hasOfferSent,
  } = useMemo(
    () => getStageRoleFlags(application, stages, currentColumnStage),
    [application, stages, currentColumnStage]
  );

  // dnd-kit sortable hook - disabled if rejected or interview cancelled
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: application._id,
    disabled: isRejected || isInterviewCancelled,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  // Extract display info & deterministic avatar style
  const { name, initials, avatarBg, jobTitle } = useMemo(
    () => getCandidateDisplayInfo(application),
    [application]
  );

  const hasScore = application.aiFitScore !== null && application.aiFitScore !== undefined;
  const aiScore = application.aiFitScore ?? 0;

  // Card accent color matching Kanban Stage Color (or rose red if rejected or interview cancelled)
  const cardColor = useMemo(() => {
    if (isRejected || isInterviewCancelled) return "#f43f5e";
    if (stageColor) return stageColor;
    const found = stages.find((s) => s._id === application.currentStageId);
    return found?.color || "#6366f1";
  }, [isRejected, isInterviewCancelled, stageColor, stages, application.currentStageId]);

  // Current, previous, and next stage calculation
  const currentStageIndex = useMemo(() => {
    if (!stages || stages.length === 0) return -1;
    return stages.findIndex((s) => s._id === application.currentStageId || s.name === application.currentStageId);
  }, [stages, application.currentStageId]);

  const prevStage = useMemo(() => {
    if (!stages || currentStageIndex <= 0) return null;
    return stages[currentStageIndex - 1];
  }, [stages, currentStageIndex]);

  const nextStage = useMemo(() => {
    if (!stages || currentStageIndex === -1 || currentStageIndex >= stages.length - 1) return null;
    return stages[currentStageIndex + 1];
  }, [stages, currentStageIndex]);

  // Format applied date
  const formattedDate = useMemo(
    () => formatShortAppliedDate(application.appliedAt),
    [application.appliedAt]
  );

  // Evaluated criteria calculation
  const { total: totalCriteria, passed: passedCriteria } = useMemo(
    () => getCriteriaSummary(application),
    [application]
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(isRejected || isInterviewCancelled ? {} : attributes)}
      {...(isRejected || isInterviewCancelled ? {} : listeners)}
      onClick={() => onSelect && onSelect(application)}
      className={`bg-white/75 border rounded-2xl overflow-hidden transition-all flex flex-col justify-between group select-none relative min-h-[152px] ${
        isRejected || isInterviewCancelled
          ? "opacity-80 bg-slate-100/70 border-rose-200/90 hover:bg-slate-100/90 shadow-2xs cursor-pointer"
          : isOverlay
          ? "border-indigo-400/80 bg-white/95 backdrop-blur-md shadow-2xl ring-2 ring-indigo-500/30 scale-[1.02] rotate-1 cursor-grabbing"
          : "hover:bg-white/95 backdrop-blur-sm border-slate-200/60 hover:border-slate-300 shadow-2xs hover:shadow-md cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Top Accent Strip */}
      <div
        className="h-2 w-full shrink-0 transition-colors"
        style={{ backgroundColor: cardColor }}
      />

      {/* Card Content Body */}
      <div className="p-3 flex flex-col justify-between flex-1 gap-2.5">
        {/* Top Row: Avatar (Left) + Candidate Name & Job Title (Center) + Score (Top Right) */}
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 border ${avatarBg} shadow-2xs mt-0.5`}
            >
              {initials}
            </div>

            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h4
                  className={`text-[14px] font-black truncate leading-snug transition-colors ${
                    isRejected || isInterviewCancelled ? "text-slate-600 line-through decoration-slate-400" : "text-gray-900 group-hover:text-indigo-600"
                  }`}
                  title={name}
                >
                  {name}
                </h4>
                {isInterviewCancelled ? (
                  <span
                    className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200/90 text-[10px] font-extrabold shrink-0"
                    title={application.interviewCancelReason ? `Lý do hủy lịch: ${application.interviewCancelReason}` : "Lịch phỏng vấn đã bị hủy"}
                  >
                    Đã hủy lịch
                  </span>
                ) : isRejected ? (
                  <span
                    className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 border border-rose-200 text-[10px] font-extrabold shrink-0"
                    title={application.rejectReason ? `Lý do từ chối: ${application.rejectReason}` : "Hồ sơ đã bị từ chối"}
                  >
                    Đã từ chối
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 pt-0.5 min-w-0">
                <Briefcase size={12} className={isRejected || isInterviewCancelled ? "text-slate-400 shrink-0" : "text-indigo-500 shrink-0"} />
                <span
                  className="truncate font-semibold text-slate-600 text-[11.5px]"
                  title={jobTitle}
                >
                  {jobTitle}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Score Circle placed at Top Right */}
            {hasScore ? (
              <div
                className="relative w-9 h-9 shrink-0 flex items-center justify-center"
                title={`Điểm AI Matching: ${aiScore}`}
              >
                <svg className="w-9 h-9 -rotate-90 transform" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    className={
                      aiScore >= 70
                        ? "text-emerald-100"
                        : aiScore >= 50
                        ? "text-amber-100"
                        : "text-rose-100"
                    }
                    stroke="currentColor"
                    strokeWidth="3.2"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    className={
                      aiScore >= 70
                        ? "text-emerald-500"
                        : aiScore >= 50
                        ? "text-amber-500"
                        : "text-rose-500"
                    }
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeDasharray={88}
                    strokeDashoffset={88 - (Math.min(100, Math.max(0, aiScore)) / 100) * 88}
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  className={`absolute text-[12px] font-black tracking-tight ${
                    aiScore >= 70
                      ? "text-emerald-700"
                      : aiScore >= 50
                      ? "text-amber-700"
                      : "text-rose-600"
                  }`}
                >
                  {aiScore}
                </span>
              </div>
            ) : (
              <span className="text-[10px] text-gray-400 font-bold italic bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-lg shrink-0">
                --
              </span>
            )}
          </div>
        </div>

        {/* Middle Row: Applied Date (Left) + Compact Action Icons (Center) + Criteria Passed (Right) */}
        <div className="flex items-center justify-between gap-1.5 text-[11.5px] font-medium pt-0.5">
          <div className="flex items-center gap-1.5 font-semibold text-slate-500 shrink-0">
            <Calendar size={12} className="text-gray-400 shrink-0" />
            <span>{formattedDate}</span>
          </div>

          {/* Compact Action Icons Row (Same 24px height as Criteria Badge) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isOfferStage && !isRejected && !isHired && (
              hasOfferSent ? (
                <div
                  className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 border border-amber-300/80 flex items-center justify-center shrink-0 shadow-2xs"
                  title="Đã gửi Offer"
                >
                  <CheckCircle2 size={13} />
                </div>
              ) : onCreateOffer ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCreateOffer(application);
                  }}
                  className="w-6 h-6 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white border border-emerald-200/90 hover:border-emerald-600 flex items-center justify-center transition-all shadow-2xs active:scale-90 cursor-pointer shrink-0"
                  title="Soạn Đề Nghị Nhận Việc (Offer)"
                >
                  <FileText size={13} />
                </button>
              ) : null
            )}

            {isDeptReviewStage && !isRejected && !isHired && (
              hasScheduledInterview ? (
                <div
                  className="w-6 h-6 rounded-lg bg-sky-50 text-sky-600 border border-sky-300/80 flex items-center justify-center shrink-0 shadow-2xs"
                  title="Đã lên lịch phỏng vấn"
                >
                  <CalendarCheck2 size={13} />
                </div>
              ) : onCreateInterview ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCreateInterview(application);
                  }}
                  className="w-6 h-6 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200/90 hover:border-indigo-600 flex items-center justify-center transition-all shadow-2xs active:scale-90 cursor-pointer shrink-0"
                  title="Tạo Lịch Phỏng Vấn"
                >
                  <CalendarPlus size={13} />
                </button>
              ) : null
            )}

            {!isRejected && !isInterviewCancelled && onRejectCandidate && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRejectCandidate(application);
                }}
                className="w-6 h-6 rounded-lg bg-rose-50/80 hover:bg-rose-600 text-rose-500 hover:text-white border border-rose-200/80 hover:border-rose-600 flex items-center justify-center transition-all shadow-2xs active:scale-90 cursor-pointer shrink-0"
                title="Từ chối ứng viên"
              >
                <UserX size={13} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {totalCriteria > 0 && (
              <div
                className="h-6 flex items-center gap-1 px-2 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/90 shadow-2xs transition-colors shrink-0"
                title={`${passedCriteria}/${totalCriteria} tiêu chí đạt yêu cầu`}
              >
                <CheckCircle2
                  size={12}
                  className="text-emerald-600 shrink-0"
                  strokeWidth={2.2}
                />
                <span>{passedCriteria}/{totalCriteria} tiêu chí đạt</span>
              </div>
            )}

            {application.isMissingMandatory && (
              <div
                className="w-6 h-6 bg-rose-50 border border-rose-200/90 rounded-lg text-rose-600 flex items-center justify-center shadow-2xs shrink-0"
                title="Thiếu tiêu chí Bắt buộc"
              >
                <AlertTriangle size={12} />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Footer: Stage Navigation Controls (Disabled if Rejected or Interview Cancelled) */}
        <div
          className="pt-2 border-t border-slate-100 flex items-center gap-1.5 justify-between w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Left Arrow Button (Lùi về giai đoạn trước) */}
          <button
            type="button"
            disabled={!prevStage || isRejected || isInterviewCancelled}
            onClick={(e) => {
              e.stopPropagation();
              if (prevStage && !isRejected && !isInterviewCancelled) {
                onMoveStage && onMoveStage(application._id, prevStage._id!);
              }
            }}
            className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all duration-150 shrink-0 ${
              !prevStage || isRejected || isInterviewCancelled
                ? "bg-slate-50 text-slate-300 border-slate-200/60 cursor-not-allowed opacity-35 select-none"
                : "bg-indigo-50/80 hover:bg-indigo-600 text-indigo-600 hover:text-white border-indigo-200/70 hover:border-indigo-600 shadow-2xs hover:shadow-xs active:scale-90 cursor-pointer"
            }`}
            title={
              isInterviewCancelled
                ? "Không thể chuyển giai đoạn khi lịch phỏng vấn đã bị hủy"
                : isRejected
                ? "Không thể chuyển giai đoạn hồ sơ đã từ chối"
                : prevStage
                ? `Lùi giai đoạn: ${prevStage.name}`
                : "Đang ở giai đoạn đầu tiên"
            }
          >
            <ChevronLeft size={16} strokeWidth={2.4} />
          </button>

          {/* Stage Select Dropdown (Hiển thị tất cả các giai đoạn trong quy trình tuyển dụng) */}
          <div className="flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
            <CustomSelect
              size="sm"
              centerText
              disabled={isRejected || isInterviewCancelled || stages.length <= 1}
              value={application.currentStageId || ""}
              onChange={(val) => {
                if (val && val !== application.currentStageId && !isRejected && !isInterviewCancelled) {
                  onMoveStage && onMoveStage(application._id, val);
                }
              }}
              options={
                stages && stages.length > 0
                  ? stages.map((stg) => ({
                      value: stg._id || stg.name,
                      label: stg.name,
                    }))
                  : [{ value: application.currentStageId || "", label: "Đổi giai đoạn" }]
              }
              placeholder="Đổi giai đoạn"
              className="w-full text-center"
            />
          </div>

          {/* Right Arrow Button */}
          <button
            type="button"
            disabled={!nextStage || isRejected || isInterviewCancelled}
            onClick={(e) => {
              e.stopPropagation();
              if (nextStage && !isRejected && !isInterviewCancelled) onMoveStage && onMoveStage(application._id, nextStage._id!);
            }}
            className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all duration-150 shrink-0 ${
              !nextStage || isRejected || isInterviewCancelled
                ? "bg-slate-50 text-slate-300 border-slate-200/60 cursor-not-allowed opacity-35"
                : "bg-indigo-50/80 hover:bg-indigo-600 text-indigo-600 hover:text-white border-indigo-200/70 hover:border-indigo-600 shadow-2xs hover:shadow-xs active:scale-90 cursor-pointer"
            }`}
            title={isInterviewCancelled ? "Không thể chuyển giai đoạn khi lịch phỏng vấn đã bị hủy" : isRejected ? "Không thể chuyển giai đoạn hồ sơ đã từ chối" : nextStage ? `Chuyển tiếp: ${nextStage.name}` : "Đang ở giai đoạn cuối cùng"}
          >
            <ChevronRight size={16} strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </div>
  );
}