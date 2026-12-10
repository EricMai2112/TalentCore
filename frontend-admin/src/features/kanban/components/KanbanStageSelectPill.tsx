"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { PipelineStage } from "@/src/features/job-description/types/job-description.types";

interface KanbanStageSelectPillProps {
  stages: PipelineStage[];
  currentStage?: PipelineStage;
  accentColor?: string;
  disabled?: boolean;
  disabledTitle?: string;
  onSelectStage: (stageId: string) => void;
}

export default function KanbanStageSelectPill({
  stages,
  currentStage,
  accentColor,
  disabled = false,
  disabledTitle,
  onSelectStage,
}: KanbanStageSelectPillProps) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({
    position: "fixed",
    zIndex: 99999,
    visibility: "hidden",
  });

  const stageColor = accentColor || currentStage?.color || "#6366f1";
  const stageName = currentStage?.name || "Chưa xác định";
  const currentKey = currentStage?._id || currentStage?.name || "";
  const isInteractive = !disabled && stages.length > 1;

  const computePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const estimatedHeight = Math.min(stages.length * 38 + 16, 260);
    const dropdownHeight = dropdownRef.current
      ? dropdownRef.current.offsetHeight
      : estimatedHeight;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const placeAbove = spaceBelow < dropdownHeight + 12 && spaceAbove > spaceBelow;

    const style: React.CSSProperties = {
      position: "fixed",
      left: `${rect.left}px`,
      minWidth: `${Math.max(rect.width, 195)}px`,
      maxWidth: "calc(100vw - 32px)",
      zIndex: 99999,
      visibility: "visible",
    };

    if (placeAbove) {
      style.bottom = `${window.innerHeight - rect.top + 6}px`;
      style.top = "auto";
    } else {
      style.top = `${rect.bottom + 6}px`;
      style.bottom = "auto";
    }

    setMenuStyle(style);
  }, [stages.length]);

  const handleToggle = () => {
    if (!isInteractive) return;
    if (!isOpen) {
      computePosition();
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!isOpen) return;

    const frameId = requestAnimationFrame(computePosition);

    const handleScrollOrResize = (e: Event) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target as Node)) {
        return;
      }
      computePosition();
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, computePosition]);

  return (
    <div className="inline-flex">
      <button
        ref={buttonRef}
        type="button"
        disabled={!isInteractive}
        onClick={handleToggle}
        title={disabled ? disabledTitle : `Đổi giai đoạn (hiện tại: ${stageName})`}
        style={{
          backgroundColor: `${stageColor}16`,
          borderColor: `${stageColor}45`,
          color: stageColor,
        }}
        className={`w-[172px] inline-flex items-center justify-between gap-2 px-3 py-1 rounded-full border text-[11.5px] font-bold transition-all backdrop-blur-xs shadow-2xs ${
          isInteractive
            ? "cursor-pointer hover:brightness-95 active:scale-[0.98]"
            : "cursor-default opacity-80"
        } ${isOpen ? "ring-2 ring-indigo-500/25" : ""}`}
      >
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: stageColor }}
        />
        <span className="flex-1 text-center truncate">{stageName}</span>
        {isInteractive && (
          <ChevronDown
            size={13}
            strokeWidth={2.4}
            className={`shrink-0 transition-transform duration-150 opacity-80 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={dropdownRef}
            style={menuStyle}
            onClick={(e) => e.stopPropagation()}
            className="bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-900/10 p-1.5 max-h-[260px] overflow-y-auto [scrollbar-width:thin]"
          >
            {stages.map((stage) => {
              const key = stage._id || stage.name;
              const isSelected = key === currentKey;
              const itemColor = stage.color || "#6366f1";

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    if (!isSelected && key) {
                      onSelectStage(key);
                    }
                  }}
                  className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-indigo-50/90 text-indigo-700 font-bold"
                      : "text-slate-700 hover:bg-slate-100/80"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: itemColor }}
                    />
                    <span className="truncate">{stage.name}</span>
                  </span>
                  {isSelected && (
                    <Check size={14} className="text-indigo-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
