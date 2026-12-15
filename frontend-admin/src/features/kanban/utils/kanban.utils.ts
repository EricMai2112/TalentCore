import { PipelineStage } from "@/src/features/job-description/types/job-description.types";
import { KanbanApplication } from "../types/kanban.types";

export type KanbanViewMode = "kanban" | "table";

export const KANBAN_VIEW_MODE_STORAGE_KEY = "talentcore_kanban_view_mode";

type StageWithOptionalType = PipelineStage & {
  stageType?: string;
  type?: string;
};

export function isApplicationRejected(app: KanbanApplication): boolean {
  return (
    app.status === "REJECTED" ||
    app.reviewStatus === "Rejected" ||
    Boolean(
      app.stageName &&
        (app.stageName.toLowerCase().includes("từ chối") ||
          app.stageName.toLowerCase().includes("reject"))
    )
  );
}

export function isApplicationInterviewCancelled(app: KanbanApplication): boolean {
  return (
    app.interviewConfirmationStatus === "CANCELLED" ||
    app.interviewStatus === "CANCELLED"
  );
}

const SCHEDULED_CONFIRMATION_STATUSES = new Set([
  "WAITING_HR_APPROVAL",
  "SCHEDULED",
  "CONFIRMED",
  "CANCEL_REQUESTED",
  "RESCHEDULE_REQUESTED",
]);

export function hasApplicationScheduledInterview(app: KanbanApplication): boolean {
  if (typeof app.hasScheduledInterview === "boolean") {
    return app.hasScheduledInterview;
  }
  if (isApplicationInterviewCancelled(app)) return false;
  if (app.interviewConfirmationStatus === "WAITING_DEPT_SCHEDULE") return false;
  if (app.interviewDate) return true;
  if (
    app.interviewConfirmationStatus &&
    SCHEDULED_CONFIRMATION_STATUSES.has(app.interviewConfirmationStatus)
  ) {
    return true;
  }
  return false;
}

export function hasApplicationOfferSent(app: KanbanApplication): boolean {
  if (typeof app.hasOfferSent === "boolean") {
    return app.hasOfferSent;
  }
  return app.offerStatus === "SENT" || app.offerStatus === "ACCEPTED";
}

export function findHiredStage(stages: PipelineStage[]): PipelineStage | undefined {
  if (!stages.length) return undefined;
  return (
    stages.find((stg: StageWithOptionalType) => {
      const st = stg.stageType || stg.type;
      const nameLower = (stg.name || "").trim().toLowerCase();
      return (
        st === "HIRED" ||
        nameLower.includes("hired") ||
        nameLower.includes("trúng tuyển") ||
        nameLower.includes("nhận việc") ||
        nameLower.includes("đã tuyển")
      );
    }) || stages[stages.length - 1]
  );
}

export function resolveEffectiveStage(
  app: KanbanApplication,
  stages: PipelineStage[]
): PipelineStage | undefined {
  if (!stages.length) return undefined;

  if (app.status === "HIRED") {
    const hiredStage = findHiredStage(stages);
    if (hiredStage) return hiredStage;
  }

  const matched = stages.find(
    (s) => s._id === app.currentStageId || s.name === app.currentStageId
  );
  return matched || stages[0];
}

export function resolveEffectiveStageIndex(
  app: KanbanApplication,
  stages: PipelineStage[]
): number {
  if (!stages.length) return -1;
  const effective = resolveEffectiveStage(app, stages);
  if (!effective) return -1;
  return stages.findIndex(
    (s) =>
      (effective._id && s._id === effective._id) ||
      s.name === effective.name
  );
}

export function getStageRoleFlags(
  app: KanbanApplication,
  stages: PipelineStage[],
  currentColumnStage?: PipelineStage
) {
  const isRejected = isApplicationRejected(app);
  const isInterviewCancelled = isApplicationInterviewCancelled(app);
  const stage = (currentColumnStage || resolveEffectiveStage(app, stages)) as
    | StageWithOptionalType
    | undefined;
  const stageName = stage?.name?.toLowerCase().trim() || "";
  const stageType = stage?.stageType || stage?.type;

  const isHired =
    app.status === "HIRED" ||
    stageType === "HIRED" ||
    stageName.includes("hired") ||
    stageName.includes("trúng tuyển") ||
    stageName.includes("đã tuyển") ||
    stageName === "nhận việc" ||
    stageName === "đã nhận việc";

  const isOfferStage =
    !isHired &&
    app.status !== "HIRED" &&
    (stageType === "OFFER" ||
      stageName.includes("offer") ||
      stageName.includes("đề nghị") ||
      stageName.includes("thư mời"));

  const isDeptReviewStage =
    !isRejected &&
    !isInterviewCancelled &&
    !isHired &&
    app.status !== "HIRED" &&
    (stageType === "DEPARTMENT_REVIEW" ||
      stageName.includes("department review") ||
      stageName.includes("department") ||
      stageName.includes("đánh giá phòng ban") ||
      stageName.includes("phòng ban") ||
      stageName.includes("chuyên môn"));

  return {
    isRejected,
    isInterviewCancelled,
    isHired,
    isOfferStage,
    isDeptReviewStage,
    hasScheduledInterview: hasApplicationScheduledInterview(app),
    hasOfferSent: hasApplicationOfferSent(app),
    effectiveStage: stage,
  };
}

export function getCandidateDisplayInfo(app: KanbanApplication) {
  const candidate = app.candidateId;
  const user = candidate?.userId;
  const job = app.jobDescriptionId;

  const name =
    user?.name || candidate?.fullName || candidate?.profileName || "Ứng viên";
  const email = user?.email || candidate?.email || "";
  const avatarUrl = user?.avatar || candidate?.avatarUrl || "";
  const jobTitle = job?.title || "Vị trí tuyển dụng";

  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[parts.length - 2][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();

  const colors = [
    "bg-[#eff8ff] text-[#0052cc] border-[#c3daf2]",
    "bg-[#e0f2fe] text-[#0284c7] border-[#bae6fd]",
    "bg-cyan-50 text-cyan-700 border-cyan-200",
    "bg-violet-50 text-[#7c3aed] border-violet-200",
    "bg-emerald-50 text-emerald-700 border-emerald-200",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
  const avatarBg = colors[hash % colors.length];

  return {
    name,
    email,
    avatarUrl,
    initials,
    avatarBg,
    jobTitle,
  };
}

export function getCriteriaSummary(app: KanbanApplication) {
  const evaluatedCriteria = app.aiEvaluation?.evaluatedCriteria || [];
  const total = evaluatedCriteria.length;
  const passed = evaluatedCriteria.filter((c) => c.isPassed).length;
  return {
    total,
    passed,
    isMissingMandatory: Boolean(app.isMissingMandatory),
  };
}

export function formatShortAppliedDate(appliedAt?: string): string {
  if (!appliedAt) return "Mới";
  try {
    const d = new Date(appliedAt);
    if (Number.isNaN(d.getTime())) return "Mới";
    return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, "0")}`;
  } catch {
    return "Mới";
  }
}

export function formatFullAppliedDate(appliedAt?: string): string {
  if (!appliedAt) return "--";
  try {
    const d = new Date(appliedAt);
    if (Number.isNaN(d.getTime())) return "--";
    return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, "0")}/${d.getFullYear()}`;
  } catch {
    return "--";
  }
}

export function sortKanbanApplications(
  a: KanbanApplication,
  b: KanbanApplication
): number {
  const scoreA =
    a.aiFitScore !== null && a.aiFitScore !== undefined ? a.aiFitScore : -1;
  const scoreB =
    b.aiFitScore !== null && b.aiFitScore !== undefined ? b.aiFitScore : -1;

  if (scoreB !== scoreA) {
    return scoreB - scoreA;
  }

  const evidenceA =
    a.evidenceStrengthScore ?? a.aiEvaluation?.evidenceStrengthScore ?? 0;
  const evidenceB =
    b.evidenceStrengthScore ?? b.aiEvaluation?.evidenceStrengthScore ?? 0;

  if (evidenceB !== evidenceA) {
    return evidenceB - evidenceA;
  }

  const timeA = new Date(a.appliedAt || 0).getTime();
  const timeB = new Date(b.appliedAt || 0).getTime();
  return timeB - timeA;
}
