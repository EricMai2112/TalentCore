"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Inbox } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { PipelineStage } from "@/src/features/job-description/types/job-description.types";
import { KanbanApplication } from "../types/kanban.types";
import CandidateKanbanCard from "./CandidateKanbanCard";

interface KanbanColumnProps {
  stage: PipelineStage;
  stages?: PipelineStage[];
  applications: KanbanApplication[];
  onSelectCandidate: (app: KanbanApplication) => void;
  onMoveStage?: (appId: string, targetStageId: string) => void;
  onRejectCandidate?: (app: KanbanApplication) => void;
  onCreateOffer?: (app: KanbanApplication) => void;
  onCreateInterview?: (app: KanbanApplication) => void;
  style?: React.CSSProperties;
  className?: string;
  isDropDisabled?: boolean;
  isDraggingAny?: boolean;
}

export default function KanbanColumn({
  stage,
  stages = [],
  applications,
  onSelectCandidate,
  onMoveStage,
  onRejectCandidate,
  onCreateOffer,
  onCreateInterview,
  style,
  className = "w-[335px]",
  isDropDisabled = false,
  isDraggingAny = false,
}: KanbanColumnProps) {
  const stageId = stage._id || stage.name;
  const { setNodeRef, isOver } = useDroppable({
    id: stageId,
    disabled: isDropDisabled,
  });

  const itemIds = useMemo(
    () => applications.map((app) => app._id),
    [applications]
  );

  const stageColorHex = stage.color || "#6366f1";

  // Overlay scrollbar state (takes 0px layout space so cards stay 100% full width)
  const scrollRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{
    visible: boolean;
    topPercent: number;
    heightPercent: number;
  }>({ visible: false, topPercent: 0, heightPercent: 0 });

  const updateScrollThumb = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    if (scrollHeight <= clientHeight + 2) {
      setThumb((prev) =>
        prev.visible ? { visible: false, topPercent: 0, heightPercent: 0 } : prev
      );
      return;
    }

    const heightPercent = Math.max((clientHeight / scrollHeight) * 100, 12);
    const maxScrollTop = scrollHeight - clientHeight;
    const topPercent =
      maxScrollTop > 0
        ? (scrollTop / maxScrollTop) * (100 - heightPercent)
        : 0;

    setThumb({
      visible: true,
      topPercent,
      heightPercent,
    });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const frameId = requestAnimationFrame(updateScrollThumb);
    const resizeObserver = new ResizeObserver(() => {
      updateScrollThumb();
    });
    resizeObserver.observe(el);
    if (el.firstElementChild) {
      resizeObserver.observe(el.firstElementChild);
    }

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, [applications.length, updateScrollThumb]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group/col bg-white/40 backdrop-blur-md border rounded-3xl overflow-hidden shrink-0 h-full min-h-0 flex flex-col transition-all duration-200 ${
        isDropDisabled && isDraggingAny
          ? "opacity-50 bg-slate-100/40 border-dashed border-slate-300 pointer-events-none select-none"
          : isOver
          ? "border-indigo-400 bg-indigo-50/50 ring-2 ring-indigo-500/20 shadow-md"
          : "border-white/60 shadow-xs hover:border-slate-300/80"
      } ${className}`}
    >
      {/* Full-width Stage Header spanning across the entire column top */}
      <div
        className="w-full py-2.5 px-4 flex items-center justify-between shadow-xs transition-colors shrink-0"
        style={{
          backgroundColor: stageColorHex,
        }}
      >
        <span
          className="text-white text-xs font-black tracking-wider uppercase truncate flex-1"
          title={stage.name}
        >
          {stage.name}
        </span>

        <span className="bg-white/25 backdrop-blur-md text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full border border-white/40 ml-2 shrink-0 shadow-2xs">
          {applications.length}
        </span>
      </div>

      {/* Column Body with Independent Vertical Scroll + Overlay Scrollbar (0px layout impact) */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <div
          ref={scrollRef}
          onScroll={updateScrollThumb}
          className="p-2 flex-1 min-h-0 overflow-y-auto flex flex-col no-scrollbar"
        >
          <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
            <div className="flex-1 space-y-2.5 min-h-full flex flex-col">
              {applications.length === 0 ? (
                <div className="h-full flex-1 flex flex-col items-center justify-center py-16 text-gray-300 space-y-2 select-none">
                  <div className="w-12 h-12 rounded-full bg-gray-100 border border-gray-200/60 flex items-center justify-center text-gray-400">
                    <Inbox size={22} />
                  </div>
                  <span className="text-xs font-semibold text-gray-400">Trống</span>
                </div>
              ) : (
                applications.map((app) => (
                  <CandidateKanbanCard
                    key={app._id}
                    application={app}
                    stages={stages}
                    currentColumnStage={stage}
                    stageColor={stageColorHex}
                    onSelect={onSelectCandidate}
                    onMoveStage={onMoveStage}
                    onRejectCandidate={onRejectCandidate}
                    onCreateOffer={onCreateOffer}
                    onCreateInterview={onCreateInterview}
                  />
                ))
              )}
            </div>
          </SortableContext>
        </div>

        {/* Floating Overlay Scrollbar (renders inside column right margin, 0px width impact) */}
        {thumb.visible && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[2px] top-2 bottom-2 w-[4px] rounded-full bg-blue-500/10 overflow-hidden"
          >
            <div
              className="w-full rounded-full bg-[#3B82F6]/50 group-hover/col:bg-[#3B82F6]/80 transition-colors duration-150"
              style={{
                height: `${thumb.heightPercent}%`,
                transform: `translateY(${(thumb.topPercent / thumb.heightPercent) * 100}%)`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
