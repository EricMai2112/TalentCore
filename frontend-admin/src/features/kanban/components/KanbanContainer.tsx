"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Briefcase, ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  closestCorners,
} from "@dnd-kit/core";
import { Department, JobDescription, PipelineStage, JobStatus } from "@/src/features/job-description/types/job-description.types";
import { KanbanApplication } from "../types/kanban.types";
import { kanbanApi } from "../services/kanban.api";
import { interviewsApi } from "@/src/features/interviews/services/interviews.api";
import { DeptScheduleFormModal } from "@/src/features/interviews/components/DeptScheduleFormModal";
import { InterviewItem } from "@/src/features/interviews/types/interview.types";
import { useAuth } from "@/src/providers/AuthProvider";
import { UserRole } from "@/src/features/users/types/user.types";
import dynamic from "next/dynamic";
import KanbanHeaderFilters from "./KanbanHeaderFilters";
import KanbanColumn from "./KanbanColumn";
import CandidateKanbanCard from "./CandidateKanbanCard";
import KanbanTableView from "./KanbanTableView";
import {
  KANBAN_VIEW_MODE_STORAGE_KEY,
  KanbanViewMode,
  findHiredStage,
  isApplicationRejected,
  sortKanbanApplications,
} from "../utils/kanban.utils";
import { RejectCandidateModal } from "@/src/components/common";
import { useToast } from "@/src/hooks/useToast";
import Toast from "@/src/components/common/Toast";
import { io, Socket } from "socket.io-client";
import { env } from "@/src/config/env.config";

// Lazy load heavy CandidateDetailModal on demand
const CandidateDetailModal = dynamic(
  () => import("@/src/features/candidates/components/CandidateDetailModal"),
  { ssr: false }
);

interface KanbanContainerProps {
  initialDepartments: Department[];
  initialJobs: JobDescription[];
  initialApplications: KanbanApplication[];
}

const DEFAULT_STAGES: PipelineStage[] = [
  { _id: "stage-1", name: "Mới ứng tuyển", color: "#6366f1", order: 1 },
  { _id: "stage-2", name: "Sàng lọc CV", color: "#f59e0b", order: 2 },
  { _id: "stage-3", name: "Phỏng vấn sơ loại", color: "#8b5cf6", order: 3 },
  { _id: "stage-4", name: "Phỏng vấn chuyên môn", color: "#3b82f6", order: 4 },
  { _id: "stage-5", name: "Đề nghị nhận việc", color: "#10b981", order: 5 },
];

export default function KanbanContainer({
  initialDepartments,
  initialJobs,
  initialApplications,
}: KanbanContainerProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { toast, showToast, hideToast } = useToast();
  const isDeptManager = user?.role === UserRole.DEPARTMENT_MANAGER;

  const userDeptId = useMemo(() => {
    if (!user?.departmentId) return "";
    return typeof user.departmentId === "string" ? user.departmentId : (user.departmentId as any)._id;
  }, [user]);

  // Selected filters state with safe initializers
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>(() => {
    if (isDeptManager && userDeptId) return userDeptId;
    return initialDepartments.length > 0 ? initialDepartments[0]._id : "";
  });

  const [selectedJobId, setSelectedJobId] = useState<string>(() => {
    const defaultDeptId = (isDeptManager && userDeptId) || (initialDepartments.length > 0 ? initialDepartments[0]._id : "");
    if (defaultDeptId) {
      const deptJobs = initialJobs.filter((j) => {
        const dId = typeof j.departmentId === "object" ? j.departmentId?._id : j.departmentId;
        return dId === defaultDeptId && j.status === JobStatus.JD_CREATED;
      });
      if (deptJobs.length > 0) return deptJobs[0]._id;
    }
    return "";
  });

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [scoreFilter, setScoreFilter] = useState<string>("all");
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>("all");
  const [showRejected, setShowRejected] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<KanbanViewMode>("kanban");

  // Real-time applications state
  const [applications, setApplications] = useState<KanbanApplication[]>(initialApplications);
  const [selectedCandidateApp, setSelectedCandidateApp] = useState<KanbanApplication | null>(null);
  const [rejectingKanbanApp, setRejectingKanbanApp] = useState<KanbanApplication | null>(null);
  const [activeApplication, setActiveApplication] = useState<KanbanApplication | null>(null);
  const [selectedDeptScheduleInterview, setSelectedDeptScheduleInterview] = useState<InterviewItem | null>(null);
  const [isDeptScheduleModalOpen, setIsDeptScheduleModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Backward move confirmation modal state (BUG-LOGIC-02 / REG-03)
  const [backwardMoveTarget, setBackwardMoveTarget] = useState<{
    appId: string;
    targetStageId: string;
    candidateName: string;
    fromStageName: string;
    toStageName: string;
  } | null>(null);
  const [backwardReason, setBackwardReason] = useState<string>("");

  // Real-time synchronization via WebSocket (BUG-ASYNC-01 / REG-05)
  useEffect(() => {
    if (!selectedJobId) return;
    const socketUrl = env.apiUrl.replace(/\/api\/?$/, "");
    const socket: Socket = io(socketUrl, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });

    socket.on(
      "kanban:card_moved",
      (data: {
        applicationId: string;
        jobDescriptionId: string;
        sourceStageId?: string;
        targetStageId: string;
        updatedAt: string;
      }) => {
        if (data.jobDescriptionId === selectedJobId) {
          setApplications((prev) =>
            prev.map((app) =>
              app._id === data.applicationId
                ? { ...app, currentStageId: data.targetStageId }
                : app
            )
          );
        }
      }
    );

    return () => {
      socket.disconnect();
    };
  }, [selectedJobId]);

  // Carousel 4-stages-per-page state
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragHoverEdgeRef = useRef<"left" | "right" | null>(null);
  const slideTimerRef = useRef<NodeJS.Timeout | null>(null);
  const slideIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [edgeActive, setEdgeActive] = useState<"left" | "right" | null>(null);

  // dnd-kit sensors setup with pointer distance activation constraint
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  // Client mount state to prevent SSR hydration mismatch
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
    try {
      const saved = window.localStorage.getItem(KANBAN_VIEW_MODE_STORAGE_KEY);
      if (saved === "kanban" || saved === "table") {
        setViewMode(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleViewModeChange = (mode: KanbanViewMode) => {
    setViewMode(mode);
    try {
      window.localStorage.setItem(KANBAN_VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage access errors
    }
  };

  // Sync department if user is manager and not set yet
  useEffect(() => {
    if (isDeptManager && userDeptId && selectedDepartmentId !== userDeptId) {
      setSelectedDepartmentId(userDeptId);
      const deptJobs = initialJobs.filter((j) => {
        const dId = typeof j.departmentId === "object" ? j.departmentId?._id : j.departmentId;
        return dId === userDeptId && j.status === JobStatus.JD_CREATED;
      });
      if (deptJobs.length > 0) {
        setSelectedJobId(deptJobs[0]._id);
      }
    }
  }, [isDeptManager, userDeptId, selectedDepartmentId, initialJobs]);

  // Handle department filter change
  const handleDepartmentChange = (deptId: string) => {
    setSelectedDepartmentId(deptId);
    if (!deptId) {
      setSelectedJobId("");
      return;
    }
    const deptJobs = initialJobs.filter((j) => {
      const dId = typeof j.departmentId === "object" ? j.departmentId?._id : j.departmentId;
      return dId === deptId && j.status === JobStatus.JD_CREATED;
    });
    setSelectedJobId(deptJobs.length > 0 ? deptJobs[0]._id : "");
  };

  // Fetch updated applications when filters change
  useEffect(() => {
    let isSubscribed = true;

    if (!selectedJobId) {
      setApplications([]);
      return;
    }

    const fetchKanban = async () => {
      try {
        const list = await kanbanApi.getKanbanApplications({
          departmentId: selectedDepartmentId || undefined,
          jobId: selectedJobId || undefined,
          search: searchQuery || undefined,
        });
        if (isSubscribed) {
          setApplications(list);
        }
      } catch (err) {
        console.error("Lỗi lấy dữ liệu Kanban:", err);
      }
    };

    fetchKanban();

    return () => {
      isSubscribed = false;
    };
  }, [selectedDepartmentId, selectedJobId, searchQuery, refreshTrigger]);

  // Determine active pipeline stages from selected JD's pipeline template
  const activeStages = useMemo(() => {
    if (selectedJobId) {
      const matchedJob = initialJobs.find((j) => j._id === selectedJobId);
      if (
        matchedJob &&
        typeof matchedJob.pipelineTemplateId === "object" &&
        matchedJob.pipelineTemplateId?.stages?.length
      ) {
        return matchedJob.pipelineTemplateId.stages.map((s, idx) => ({
          ...s,
          order: s.order || idx + 1,
        }));
      }
    }
    return DEFAULT_STAGES;
  }, [selectedJobId, initialJobs]);

  // Index của cột mà ứng viên đang được kéo thuộc về (để chặn kéo ngược về các cột trước)
  const activeAppStageIndex = useMemo(() => {
    if (!activeApplication) return -1;
    return activeStages.findIndex(
      (s) => s._id === activeApplication.currentStageId || s.name === activeApplication.currentStageId
    );
  }, [activeApplication, activeStages]);

  // Max carousel index (ensures 4 stages fit without screen scroll)
  const maxCarouselIndex = useMemo(
    () => Math.max(0, activeStages.length - 4),
    [activeStages.length]
  );

  // Reset carousel index when switching positions/jobs
  useEffect(() => {
    setCarouselIndex(0);
  }, [selectedJobId]);

  // Keep carousel index in valid range
  useEffect(() => {
    if (carouselIndex > maxCarouselIndex) {
      setCarouselIndex(maxCarouselIndex);
    }
  }, [maxCarouselIndex, carouselIndex]);

  const handlePrev = () => {
    setCarouselIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCarouselIndex((prev) => Math.min(maxCarouselIndex, prev + 1));
  };

  // Calculated width for exactly 4 columns per view without horizontal scrolling
  const columnWidthStyle = useMemo(() => {
    if (activeStages.length < 4) {
      return `calc((100% - ${(activeStages.length - 1) * 16}px) / ${activeStages.length})`;
    }
    return "calc((100% - 48px) / 4)";
  }, [activeStages.length]);

  // Global window pointer listener: Automatically slide carousel when dragging candidate near board edges
  useEffect(() => {
    if (!activeApplication || maxCarouselIndex <= 0) {
      dragHoverEdgeRef.current = null;
      setEdgeActive(null);
      if (slideTimerRef.current) clearTimeout(slideTimerRef.current);
      if (slideIntervalRef.current) clearInterval(slideIntervalRef.current);
      return;
    }

    const clearTimers = () => {
      if (slideTimerRef.current) {
        clearTimeout(slideTimerRef.current);
        slideTimerRef.current = null;
      }
      if (slideIntervalRef.current) {
        clearInterval(slideIntervalRef.current);
        slideIntervalRef.current = null;
      }
      dragHoverEdgeRef.current = null;
      setEdgeActive(null);
    };

    const handlePointerMove = (e: PointerEvent | MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX;
      const y = e.clientY;

      // Check vertical tolerance within board container
      if (y < rect.top - 80 || y > rect.bottom + 80) {
        clearTimers();
        return;
      }

      const edgeZone = 120; // 120px zone near container borders

      // Right edge detection
      if (x >= rect.right - edgeZone) {
        if (dragHoverEdgeRef.current !== "right") {
          clearTimers();
          dragHoverEdgeRef.current = "right";
          setEdgeActive("right");
          slideTimerRef.current = setTimeout(() => {
            setCarouselIndex((prev) => Math.min(maxCarouselIndex, prev + 1));
            slideIntervalRef.current = setInterval(() => {
              setCarouselIndex((prev) => Math.min(maxCarouselIndex, prev + 1));
            }, 600);
          }, 250);
        }
      }
      // Left edge detection
      else if (x <= rect.left + edgeZone) {
        if (dragHoverEdgeRef.current !== "left") {
          clearTimers();
          dragHoverEdgeRef.current = "left";
          setEdgeActive("left");
          slideTimerRef.current = setTimeout(() => {
            setCarouselIndex((prev) => Math.max(0, prev - 1));
            slideIntervalRef.current = setInterval(() => {
              setCarouselIndex((prev) => Math.max(0, prev - 1));
            }, 600);
          }, 250);
        }
      } else {
        if (dragHoverEdgeRef.current !== null) {
          clearTimers();
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      clearTimers();
    };
  }, [activeApplication, maxCarouselIndex]);

  // Filter applications by score threshold and showRejected status (Strict Mutually Exclusive)
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const isRejected = isApplicationRejected(app);

      // Mode 1: showRejected is false -> ONLY show active (non-rejected) candidates
      if (!showRejected && isRejected) {
        return false;
      }

      // Mode 2: showRejected is true -> ONLY show rejected candidates
      if (showRejected && !isRejected) {
        return false;
      }

      if (scoreFilter !== "all") {
        const minScore = Number(scoreFilter);
        const score = app.aiFitScore || 80;
        if (score < minScore) return false;
      }
      return true;
    });
  }, [applications, scoreFilter, showRejected]);

  // Group applications by stageId and sort by score & evidence
  const applicationsByStage = useMemo(() => {
    const map = new Map<string, KanbanApplication[]>();
    activeStages.forEach((stg) => {
      if (stg._id) map.set(stg._id, []);
    });

    filteredApplications.forEach((app) => {
      const firstStageId = activeStages[0]?._id || "";
      let sId = app.currentStageId || firstStageId;

      // Nếu ứng viên đã ở trạng thái HIRED, ưu tiên đưa vào cột Hired
      if (app.status === "HIRED") {
        const hiredStage = findHiredStage(activeStages);
        if (hiredStage?._id) {
          sId = hiredStage._id;
        }
      }

      if (map.has(sId)) {
        map.get(sId)!.push(app);
      } else {
        if (firstStageId) {
          if (!map.has(firstStageId)) map.set(firstStageId, []);
          map.get(firstStageId)!.push(app);
        }
      }
    });

    map.forEach((list) => {
      list.sort(sortKanbanApplications);
    });

    return map;
  }, [filteredApplications, activeStages]);

  // Derive valid stage filter when switching job positions
  const effectiveStageFilter = useMemo(() => {
    if (
      selectedStageFilter !== "all" &&
      !activeStages.some((s) => (s._id || s.name) === selectedStageFilter)
    ) {
      return "all";
    }
    return selectedStageFilter;
  }, [activeStages, selectedStageFilter]);

  // Handle Drag Start
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const found = applications.find((a) => a._id === active.id);
    if (found) setActiveApplication(found);
  };

  // Execute moving application stage with optimistic update & rollback
  const executeMoveStage = async (appId: string, targetStageId: string, reason?: string) => {
    const currentApp = applications.find((a) => a._id === appId);
    if (!currentApp || currentApp.currentStageId === targetStageId) return;

    // Optimistic UI Update
    setApplications((prev) =>
      prev.map((app) =>
        app._id === appId ? { ...app, currentStageId: targetStageId } : app
      )
    );

    try {
      await kanbanApi.updateApplicationStage(appId, targetStageId, reason);
    } catch (err: any) {
      console.error("Lỗi cập nhật giai đoạn phỏng vấn:", err);
      // Revert if API fails
      setApplications((prev) =>
        prev.map((app) =>
          app._id === appId ? { ...app, currentStageId: currentApp.currentStageId } : app
        )
      );
      showToast(err?.message || "Không thể chuyển giai đoạn ứng viên. Đã hoàn tác lại vị trí.", "error");
    }
  };

  // Shared handler for moving application to another stage (via drag or quick action buttons)
  const handleMoveStage = async (appId: string, targetStageId: string, reason?: string) => {
    const currentApp = applications.find((a) => a._id === appId);
    if (!currentApp || currentApp.currentStageId === targetStageId) return;

    const currentIdx = activeStages.findIndex(
      (s) => s._id === currentApp.currentStageId || s.name === currentApp.currentStageId
    );
    const targetIdx = activeStages.findIndex(
      (s) => s._id === targetStageId || s.name === targetStageId
    );

    // Kéo lùi giai đoạn: Mở modal xác nhận kèm lý do thay vì chặn cứng (BUG-LOGIC-02 / REG-03)
    if (currentIdx !== -1 && targetIdx !== -1 && targetIdx < currentIdx) {
      const cand = currentApp.candidateId as any;
      const candidateName =
        typeof cand === "object"
          ? cand?.userId?.name || cand?.fullName || cand?.profileName || "Ứng viên"
          : "Ứng viên";
      const fromStageName = activeStages[currentIdx]?.name || "Giai đoạn hiện tại";
      const toStageName = activeStages[targetIdx]?.name || "Giai đoạn trước";
      setBackwardMoveTarget({
        appId,
        targetStageId,
        candidateName,
        fromStageName,
        toStageName,
      });
      return;
    }

    await executeMoveStage(appId, targetStageId, reason);
  };

  // Handle Drag End
  const handleDragEnd = async (event: DragEndEvent) => {
    if (slideTimerRef.current) {
      clearTimeout(slideTimerRef.current);
      slideTimerRef.current = null;
    }
    if (slideIntervalRef.current) {
      clearInterval(slideIntervalRef.current);
      slideIntervalRef.current = null;
    }
    dragHoverEdgeRef.current = null;
    setEdgeActive(null);

    const { active, over } = event;
    setActiveApplication(null);
    if (!over) return;

    const appId = String(active.id);
    const overId = String(over.id);

    const currentApp = applications.find((a) => a._id === appId);
    if (!currentApp) return;

    // Over item can be a stage ID or an application ID inside a column
    let targetStageId = overId;
    const overApp = applications.find((a) => a._id === overId);
    if (overApp) {
      targetStageId = overApp.currentStageId;
    }

    if (currentApp.currentStageId === targetStageId) return;

    await handleMoveStage(appId, targetStageId);
  };

  // Handle Create Interview Schedule when in Department Review
  const handleCreateInterview = async (app: KanbanApplication) => {
    try {
      let inv = await interviewsApi.getInterviewByApplicationId(app._id);
      if (!inv) {
        const created = await interviewsApi.requestDeptSchedule(app._id);
        if (created?._id) {
          inv = await interviewsApi.getInterviewById(created._id);
        }
      } else if (
        inv._id &&
        (typeof inv.candidateId !== "object" || typeof inv.jobDescriptionId !== "object")
      ) {
        inv = await interviewsApi.getInterviewById(inv._id);
      }

      if (inv) {
        if (typeof inv.candidateId !== "object" && app.candidateId) {
          inv.candidateId = app.candidateId as any;
        }
        if (typeof inv.jobDescriptionId !== "object" && app.jobDescriptionId) {
          inv.jobDescriptionId = app.jobDescriptionId as any;
        }
        setSelectedDeptScheduleInterview(inv);
        setIsDeptScheduleModalOpen(true);
      } else {
        showToast("Không thể khởi tạo dữ liệu phỏng vấn cho ứng viên", "error");
      }
    } catch (err: any) {
      console.error("Lỗi khi mở tạo lịch phỏng vấn:", err);
      showToast(err?.message || "Không thể tạo lịch phỏng vấn", "error");
    }
  };

  // Handle Reset Filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setScoreFilter("all");
    setSelectedStageFilter("all");
    if (!isDeptManager) {
      const defaultDeptId = initialDepartments.length > 0 ? initialDepartments[0]._id : "";
      setSelectedDepartmentId(defaultDeptId);
      if (defaultDeptId) {
        const deptJobs = initialJobs.filter((j) => {
          const dId = typeof j.departmentId === "object" ? j.departmentId?._id : j.departmentId;
          return dId === defaultDeptId && j.status === JobStatus.JD_CREATED;
        });
        setSelectedJobId(deptJobs.length > 0 ? deptJobs[0]._id : "");
      } else {
        setSelectedJobId("");
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-3 overflow-hidden">
      {/* Header Filters Bar with CustomSelect, Stage Filter (Table Mode) and Right-Aligned View Switcher */}
      <div className="shrink-0">
        <KanbanHeaderFilters
          totalCount={filteredApplications.length}
          departments={initialDepartments}
          jobs={initialJobs}
          selectedDepartmentId={selectedDepartmentId}
          selectedJobId={selectedJobId}
          searchQuery={searchQuery}
          scoreFilter={scoreFilter}
          stages={activeStages}
          selectedStageId={effectiveStageFilter}
          showRejected={showRejected}
          viewMode={viewMode}
          onDepartmentChange={handleDepartmentChange}
          onJobChange={setSelectedJobId}
          onSearchChange={setSearchQuery}
          onScoreFilterChange={setScoreFilter}
          onStageFilterChange={setSelectedStageFilter}
          onShowRejectedChange={setShowRejected}
          onViewModeChange={handleViewModeChange}
          onResetFilters={handleResetFilters}
          rightSection={
            viewMode === "kanban" && maxCarouselIndex > 0 ? (
              <div className="flex items-center gap-3">
                {/* Dot Page Indicator */}
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: maxCarouselIndex + 1 }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCarouselIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        carouselIndex === idx
                          ? "w-6 bg-indigo-600"
                          : "w-2 bg-slate-300 hover:bg-slate-400"
                      }`}
                      title={`Trang ${idx + 1}`}
                    />
                  ))}
                </div>

                {/* Prev / Next Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={carouselIndex === 0}
                    onClick={handlePrev}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      carouselIndex === 0
                        ? "bg-white/40 text-slate-300 border-white/60 cursor-not-allowed"
                        : "bg-white text-slate-700 border-white/80 hover:bg-white hover:text-indigo-600 shadow-2xs active:scale-95"
                    }`}
                    title="Xem các giai đoạn trước"
                  >
                    <ChevronLeft size={15} />
                    <span>Trước</span>
                  </button>

                  <button
                    type="button"
                    disabled={carouselIndex >= maxCarouselIndex}
                    onClick={handleNext}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      carouselIndex >= maxCarouselIndex
                        ? "bg-white/40 text-slate-300 border-white/60 cursor-not-allowed"
                        : "bg-white text-slate-700 border-white/80 hover:bg-white hover:text-indigo-600 shadow-2xs active:scale-95"
                    }`}
                    title="Xem các giai đoạn tiếp theo"
                  >
                    <span>Tiếp</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            ) : null
          }
        />
      </div>

      {!selectedJobId ? (
        /* Empty State Placeholder when No Position Selected */
        <div className="w-full bg-white/20 border-2 border-slate-300/80 shadow-xl rounded-3xl p-16 flex flex-col items-center justify-center text-center space-y-4 backdrop-blur-md">
          <div className="w-16 h-16 rounded-3xl bg-blue-500/10 border border-blue-200/60 flex items-center justify-center text-[#3B82F6] shadow-2xs">
            <Briefcase size={32} />
          </div>
          <div className="max-w-md space-y-1.5">
            <h3 className="text-lg font-black text-slate-900">Vui lòng chọn Vị trí tuyển dụng</h3>
            <p className="text-xs font-semibold text-slate-500 leading-relaxed">
              Bảng Kanban hiển thị ứng viên và quy trình phỏng vấn theo từng vị trí cụ thể của phòng ban. Vui lòng chọn vị trí ở bộ lọc trên.
            </p>
          </div>
        </div>
      ) : viewMode === "table" ? (
        /* Table View Mode */
        <KanbanTableView
          applications={filteredApplications}
          stages={activeStages}
          applicationsByStage={applicationsByStage}
          selectedStageFilter={effectiveStageFilter}
          onSelectCandidate={setSelectedCandidateApp}
          onMoveStage={handleMoveStage}
          onRejectCandidate={(app) => setRejectingKanbanApp(app)}
          onCreateOffer={(app) => router.push(`/offers/create?applicationId=${app._id}`)}
          onCreateInterview={handleCreateInterview}
        />
      ) : isMounted ? (
        /* @dnd-kit DndContext Board */
        <DndContext
          id="kanban-dnd-board"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >

          {/* Carousel Viewport Container (No Horizontal Scrollbar, 4 Stages Fitted, Independent Per-Column Scroll) */}
          <div ref={containerRef} className="relative w-full flex-1 min-h-0 overflow-hidden rounded-3xl flex flex-col">
            {/* Floating Prev Button (Left) */}
            {maxCarouselIndex > 0 && carouselIndex > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className={`absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full backdrop-blur-md shadow-lg border flex items-center justify-center transition-all cursor-pointer group ${
                  edgeActive === "left"
                    ? "bg-indigo-600 text-white border-indigo-400 scale-125 shadow-xl shadow-indigo-500/50 ring-4 ring-indigo-200"
                    : "bg-white/95 text-gray-700 border-gray-200 hover:text-indigo-600 hover:scale-110 active:scale-95"
                }`}
                title="Giai đoạn trước"
              >
                <ChevronLeft size={22} className={`transition-transform ${edgeActive === "left" ? "animate-pulse" : "group-hover:-translate-x-0.5"}`} />
              </button>
            )}

            {/* Floating Next Button (Right) */}
            {maxCarouselIndex > 0 && carouselIndex < maxCarouselIndex && (
              <button
                type="button"
                onClick={handleNext}
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full backdrop-blur-md shadow-lg border flex items-center justify-center transition-all cursor-pointer group ${
                  edgeActive === "right"
                    ? "bg-indigo-600 text-white border-indigo-400 scale-125 shadow-xl shadow-indigo-500/50 ring-4 ring-indigo-200"
                    : "bg-white/95 text-gray-700 border-gray-200 hover:text-indigo-600 hover:scale-110 active:scale-95"
                }`}
                title="Giai đoạn sau"
              >
                <ChevronRight size={22} className={`transition-transform ${edgeActive === "right" ? "animate-pulse" : "group-hover:translate-x-0.5"}`} />
              </button>
            )}

            {/* Sliding Flex Track */}
            <div
              className="flex items-stretch gap-4 transition-transform duration-300 ease-in-out w-full flex-1 min-h-0 h-full"
              style={{
                transform:
                  maxCarouselIndex > 0
                    ? `translateX(calc(-${carouselIndex * 25}% - ${carouselIndex * 4}px))`
                    : "none",
              }}
            >
              {activeStages.map((stage, colIdx) => (
                <KanbanColumn
                  key={stage._id || stage.name}
                  stage={stage}
                  stages={activeStages}
                  applications={applicationsByStage.get(stage._id || "") || []}
                  onSelectCandidate={setSelectedCandidateApp}
                  onMoveStage={handleMoveStage}
                  onRejectCandidate={(app) => setRejectingKanbanApp(app)}
                  onCreateOffer={(app) => router.push(`/offers/create?applicationId=${app._id}`)}
                  onCreateInterview={handleCreateInterview}
                  style={{ width: columnWidthStyle }}
                  isDropDisabled={false}
                  isDraggingAny={Boolean(activeApplication)}
                />
              ))}
            </div>
          </div>

          {/* DragOverlay for Smooth Floating Preview (Portaled directly to document.body to bypass layout backdrop-blur containing block) */}
          {isMounted && typeof window !== "undefined" && createPortal(
            <DragOverlay dropAnimation={null}>
              {activeApplication ? (
                <div className="w-[335px]">
                  <CandidateKanbanCard
                    application={activeApplication}
                    stages={activeStages}
                    isOverlay
                  />
                </div>
              ) : null}
            </DragOverlay>,
            document.body
          )}
        </DndContext>
      ) : (
        /* Fallback SSR render before client hydration */
        <div className="relative w-full flex-1 min-h-0 overflow-hidden rounded-3xl flex flex-col">
          <div className="flex items-stretch gap-4 w-full flex-1 min-h-0 h-full">
            {activeStages.slice(0, 4).map((stage) => (
              <KanbanColumn
                key={stage._id || stage.name}
                stage={stage}
                stages={activeStages}
                applications={applicationsByStage.get(stage._id || "") || []}
                onSelectCandidate={setSelectedCandidateApp}
                onMoveStage={handleMoveStage}
                onRejectCandidate={(app) => setRejectingKanbanApp(app)}
                onCreateOffer={(app) => router.push(`/offers/create?applicationId=${app._id}`)}
                onCreateInterview={handleCreateInterview}
                style={{ width: columnWidthStyle }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Candidate Quick Detail Modal */}
      <CandidateDetailModal
        application={selectedCandidateApp}
        onClose={() => setSelectedCandidateApp(null)}
        onOpenDeptScheduleModal={(inv) => {
          setSelectedDeptScheduleInterview(inv);
          setIsDeptScheduleModalOpen(true);
        }}
      />

      {/* Quick Reject Modal for Kanban Card */}
      {rejectingKanbanApp && (
        <RejectCandidateModal
          isOpen={!!rejectingKanbanApp}
          onClose={() => setRejectingKanbanApp(null)}
          applicationId={rejectingKanbanApp._id}
          candidateName={
            typeof rejectingKanbanApp.candidateId === "object"
              ? rejectingKanbanApp.candidateId?.userId?.name ||
                rejectingKanbanApp.candidateId?.fullName ||
                (rejectingKanbanApp.candidateId?.profileName && rejectingKanbanApp.candidateId?.profileName !== "Hồ sơ của tôi"
                  ? rejectingKanbanApp.candidateId?.profileName
                  : "Ứng viên")
              : "Ứng viên"
          }
          jobTitle={
            typeof rejectingKanbanApp.jobDescriptionId === "object"
              ? rejectingKanbanApp.jobDescriptionId?.title
              : "Vị trí tuyển dụng"
          }
          onSuccess={() => {
            setApplications((prev) =>
              prev.map((app) =>
                app._id === rejectingKanbanApp._id
                  ? { ...app, status: "REJECTED", reviewStatus: "Rejected" }
                  : app
              )
            );
          }}
        />
      )}

      {/* Trưởng phòng / HR Xếp lịch & Chọn Interviewer Modal */}
      <DeptScheduleFormModal
        isOpen={isDeptScheduleModalOpen}
        onClose={() => {
          setIsDeptScheduleModalOpen(false);
          setSelectedDeptScheduleInterview(null);
        }}
        interview={selectedDeptScheduleInterview}
        onSuccess={() => {
          setIsDeptScheduleModalOpen(false);
          setSelectedDeptScheduleInterview(null);
          showToast("Đã lưu lịch phỏng vấn thành công!", "success");
          setRefreshTrigger((k) => k + 1);
        }}
      />

      {/* Modal Xác nhận Kéo lùi giai đoạn (BUG-LOGIC-02 / REG-03) - Portaled directly to document.body to cover entire viewport */}
      {isMounted && typeof window !== "undefined" && backwardMoveTarget && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop full viewport covering entire screen including navbar and sidebar */}
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
            onClick={() => {
              setBackwardMoveTarget(null);
              setBackwardReason("");
            }}
          />

          {/* Modal Card */}
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl z-10 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 text-slate-900 border border-slate-100">
            {/* Modal Header */}
            <div className="px-6 pt-6 pb-4 flex items-start justify-between border-b border-slate-100 bg-amber-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <RotateCcw size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                    Xác nhận chuyển lùi giai đoạn
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    Hồ sơ: <span className="text-slate-800 font-bold">{backwardMoveTarget.candidateName}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBackwardMoveTarget(null);
                  setBackwardReason("");
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Bạn có chắc chắn muốn chuyển ứng viên{" "}
                <span className="font-semibold text-slate-900">{backwardMoveTarget.candidateName}</span> từ giai đoạn{" "}
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                  "{backwardMoveTarget.fromStageName}"
                </span>{" "}
                về{" "}
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                  "{backwardMoveTarget.toStageName}"
                </span>?
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Lý do chuyển lùi (Ghi vào nhật ký hồ sơ)
                </label>
                <textarea
                  value={backwardReason}
                  onChange={(e) => setBackwardReason(e.target.value)}
                  placeholder="Nhập lý do chuyển lùi giai đoạn (ví dụ: Cần đánh giá lại kỹ thuật, bổ sung vòng phỏng vấn)..."
                  rows={3}
                  className="w-full text-sm border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setBackwardMoveTarget(null);
                  setBackwardReason("");
                }}
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = backwardMoveTarget;
                  const reason = backwardReason.trim();
                  setBackwardMoveTarget(null);
                  setBackwardReason("");
                  await executeMoveStage(target.appId, target.targetStageId, reason);
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer shadow-sm shadow-indigo-500/20"
              >
                Xác nhận chuyển
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {toast && <Toast toast={toast} onClose={hideToast} />}
    </div>
  );
}
