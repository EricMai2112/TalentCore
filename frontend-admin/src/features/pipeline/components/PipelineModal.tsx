"use client";

import { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Plus,
  ChevronUp,
  ChevronDown,
  Trash2,
  Check,
  AlertTriangle,
  GitBranch,
  Lock,
} from "lucide-react";
import { Stage, PipelineTemplate } from "../types/pipeline.types";
import { CustomInput, CustomButton } from "@/src/components/common";

interface PipelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, stages: Omit<Stage, "_id">[]) => Promise<void>;
  initialTemplate: PipelineTemplate | null;
  standardStages?: Omit<Stage, "_id">[];
  isSubmitting: boolean;
}

const PREDEFINED_COLORS = [
  "#3b82f6", // Blue
  "#f59e0b", // Amber
  "#6366f1", // Indigo
  "#ec4899", // Pink
  "#10b981", // Emerald
  "#8b5cf6", // Violet
  "#f43f5e", // Rose
  "#14b8a6", // Teal
  "#f97316", // Orange
  "#06b6d4", // Cyan
  "#84cc16", // Lime
  "#64748b", // Slate
];

const STANDARD_PIPELINE_STAGES: Omit<Stage, "_id">[] = [
  { name: "Applied", order: 1, color: "#3b82f6" },
  { name: "Screening", order: 2, color: "#f59e0b" },
  { name: "Department Review", order: 3, color: "#6366f1" },
  { name: "Interview", order: 4, color: "#ec4899" },
  { name: "Offer", order: 5, color: "#10b981" },
  { name: "Hired", order: 6, color: "#8b5cf6" },
];

const STANDARD_STAGE_NAME_SET = new Set(
  STANDARD_PIPELINE_STAGES.map((s) => s.name.toLowerCase())
);

const normalizeColor = (color?: string) => (color || "").trim().toLowerCase();

const isProtectedStandardStage = (stageName?: string) =>
  STANDARD_STAGE_NAME_SET.has((stageName || "").trim().toLowerCase());

function buildInitialStages(
  initialTemplate: PipelineTemplate | null,
  standardStages?: Omit<Stage, "_id">[]
): Omit<Stage, "_id">[] {
  if (initialTemplate) {
    return [...initialTemplate.stages]
      .sort((a, b) => a.order - b.order)
      .map(({ name, order, color }) => ({
        name,
        order,
        color: normalizeColor(color) || PREDEFINED_COLORS[0],
      }));
  }

  if (standardStages && standardStages.length >= STANDARD_PIPELINE_STAGES.length) {
    return [...standardStages]
      .sort((a, b) => a.order - b.order)
      .map(({ name, color }, idx) => ({
        name,
        order: idx + 1,
        color: normalizeColor(color) || PREDEFINED_COLORS[idx % PREDEFINED_COLORS.length],
      }));
  }

  return STANDARD_PIPELINE_STAGES.map((s) => ({ ...s }));
}

export default function PipelineModal(props: PipelineModalProps) {
  if (!props.isOpen || typeof document === "undefined") return null;

  return (
    <PipelineModalInner
      key={props.initialTemplate?._id ?? "new-pipeline-template"}
      {...props}
    />
  );
}

function PipelineModalInner({
  onClose,
  onSubmit,
  initialTemplate,
  standardStages,
  isSubmitting,
}: PipelineModalProps) {
  const [templateName, setTemplateName] = useState(
    () => initialTemplate?.name || ""
  );
  const [stages, setStages] = useState<Omit<Stage, "_id">[]>(() =>
    buildInitialStages(initialTemplate, standardStages)
  );
  const [newStageName, setNewStageName] = useState("");
  const [newStageColor, setNewStageColor] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const usedColors = useMemo(
    () => new Set(stages.map((s) => normalizeColor(s.color)).filter(Boolean)),
    [stages]
  );

  const firstAvailableColor = useMemo(
    () => PREDEFINED_COLORS.find((color) => !usedColors.has(color)) || "",
    [usedColors]
  );

  const effectiveNewStageColor = useMemo(() => {
    const normalized = normalizeColor(newStageColor);
    if (normalized && !usedColors.has(normalized)) {
      return normalized;
    }
    return firstAvailableColor;
  }, [newStageColor, usedColors, firstAvailableColor]);

  // Add new stage
  const handleAddStage = () => {
    const trimmedName = newStageName.trim();
    if (!trimmedName) {
      setError("Vui lòng nhập tên giai đoạn");
      return;
    }

    const isDuplicateName = stages.some(
      (st) => st.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (isDuplicateName) {
      setError(`Giai đoạn "${trimmedName}" đã tồn tại trong quy trình`);
      return;
    }

    if (!effectiveNewStageColor) {
      setError("Đã sử dụng hết bảng màu khả dụng cho các giai đoạn");
      return;
    }

    const newStage: Omit<Stage, "_id"> = {
      name: trimmedName,
      order: stages.length + 1,
      color: effectiveNewStageColor,
    };

    setStages((prev) => [...prev, newStage]);
    setNewStageName("");
    setNewStageColor("");
    setError(null);
  };

  // Remove custom stage only (protected standard stages cannot be removed)
  const handleRemoveStage = (index: number) => {
    const target = stages[index];
    if (!target) return;

    if (isProtectedStandardStage(target.name)) {
      setError(`Không thể xóa giai đoạn mặc định "${target.name}"`);
      return;
    }

    if (stages.length <= STANDARD_PIPELINE_STAGES.length) {
      setError(`Quy trình phải có tối thiểu ${STANDARD_PIPELINE_STAGES.length} giai đoạn mặc định`);
      return;
    }

    const updated = stages.filter((_, idx) => idx !== index);
    const reordered = updated.map((st, idx) => ({ ...st, order: idx + 1 }));
    setStages(reordered);
    setError(null);
  };

  // Move stage up or down
  const handleMoveStage = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= stages.length) return;

    const newStages = [...stages];
    const temp = newStages[index];
    newStages[index] = newStages[targetIndex];
    newStages[targetIndex] = temp;

    const reordered = newStages.map((st, idx) => ({ ...st, order: idx + 1 }));
    setStages(reordered);
  };

  // Update inline stage name (custom stages only)
  const handleUpdateStageName = (index: number, name: string) => {
    if (isProtectedStandardStage(stages[index]?.name)) return;
    setStages((prev) =>
      prev.map((stage, idx) => (idx === index ? { ...stage, name } : stage))
    );
  };

  // Update inline stage color (prevent duplicate colors with other stages)
  const handleUpdateStageColor = (index: number, color: string) => {
    const normalized = normalizeColor(color);
    const isUsedByOther = stages.some(
      (st, idx) => idx !== index && normalizeColor(st.color) === normalized
    );
    if (isUsedByOther) return;

    setStages((prev) =>
      prev.map((stage, idx) =>
        idx === index ? { ...stage, color: normalized } : stage
      )
    );
  };

  // Validate and submit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!templateName.trim()) {
      setError("Tên template không được để trống");
      return;
    }

    if (stages.length < STANDARD_PIPELINE_STAGES.length) {
      setError(`Quy trình cần tối thiểu ${STANDARD_PIPELINE_STAGES.length} giai đoạn chuẩn`);
      return;
    }

    const emptyStage = stages.find((st) => !st.name.trim());
    if (emptyStage) {
      setError("Tất cả giai đoạn đều phải có tên");
      return;
    }

    const currentNames = new Set(stages.map((st) => st.name.trim().toLowerCase()));
    const missingStandard = STANDARD_PIPELINE_STAGES.filter(
      (std) => !currentNames.has(std.name.toLowerCase())
    );
    if (missingStandard.length > 0) {
      setError(
        `Thiếu giai đoạn mặc định bắt buộc: ${missingStandard.map((s) => s.name).join(", ")}`
      );
      return;
    }

    try {
      await onSubmit(templateName.trim(), stages);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra");
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Full Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div
        className="relative bg-white/95 backdrop-blur-2xl rounded-3xl w-full max-w-xl shadow-2xl shadow-blue-500/10 border border-white/90 overflow-hidden flex flex-col max-h-[90vh] z-10 text-slate-900 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white/80 sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
              <GitBranch size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {initialTemplate ? "Cập nhật Pipeline Template" : "Tạo Pipeline Template mới"}
              </h3>
              <p className="text-xs text-slate-500">
                Quy trình gồm tối thiểu 6 giai đoạn chuẩn và các giai đoạn mở rộng
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5 [scrollbar-width:thin]">
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-2 text-red-800 text-xs">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Template Name Input */}
          <CustomInput
            label="Tên template"
            required
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            placeholder="VD: Standard Tech Hiring"
          />

          {/* Stages List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Các giai đoạn ({stages.length})
              </label>
              <span className="text-[11px] font-medium text-slate-400">
                6 giai đoạn chuẩn không thể xóa
              </span>
            </div>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 [scrollbar-width:thin]">
              {stages.map((stage, idx) => {
                const isProtected = isProtectedStandardStage(stage.name);
                const stageHex = normalizeColor(stage.color) || PREDEFINED_COLORS[0];

                return (
                  <div
                    key={`${stage.name}-${idx}`}
                    className="flex items-center justify-between bg-slate-50/80 border border-slate-100 rounded-2xl p-3 shadow-3xs gap-2"
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <span
                        className="w-7 h-7 rounded-xl border font-bold text-xs flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${stageHex}18`,
                          borderColor: `${stageHex}45`,
                          color: stageHex,
                        }}
                      >
                        {idx + 1}
                      </span>

                      {isProtected ? (
                        <div className="flex items-center gap-1.5 min-w-0 px-2 py-1">
                          <span
                            className="text-slate-800 font-semibold text-sm truncate"
                            title={stage.name}
                          >
                            {stage.name}
                          </span>
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={stage.name}
                          onChange={(e) => handleUpdateStageName(idx, e.target.value)}
                          className="bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:outline-none rounded px-2 py-1 text-slate-800 font-semibold text-sm flex-grow min-w-0 transition-colors"
                          placeholder="Tên giai đoạn"
                          required
                        />
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {/* Full 12-color inline picker (2 rows x 6 cols, used colors dimmed & disabled) */}
                      <div className="grid grid-cols-6 gap-1 bg-white border border-slate-100 rounded-xl p-1.5 shadow-3xs">
                        {PREDEFINED_COLORS.map((color) => {
                          const isCurrent = stageHex === color;
                          const isUsedByOther = stages.some(
                            (st, stIdx) =>
                              stIdx !== idx && normalizeColor(st.color) === color
                          );

                          return (
                            <button
                              key={color}
                              type="button"
                              disabled={isUsedByOther}
                              onClick={() => handleUpdateStageColor(idx, color)}
                              title={
                                isUsedByOther
                                  ? "Màu này đã được sử dụng ở giai đoạn khác"
                                  : isCurrent
                                  ? "Màu đang chọn"
                                  : "Chọn màu này"
                              }
                              className={`w-3.5 h-3.5 rounded-full transition-all ${
                                isUsedByOther
                                  ? "opacity-20 cursor-not-allowed"
                                  : isCurrent
                                  ? "ring-2 ring-blue-500 ring-offset-1 scale-110 cursor-pointer"
                                  : "hover:scale-125 cursor-pointer"
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          );
                        })}
                      </div>

                      {/* Reorder and Delete / Lock buttons */}
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveStage(idx, "up")}
                          className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-20 disabled:hover:text-slate-400 rounded-lg transition-colors cursor-pointer"
                          title="Di chuyển lên"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === stages.length - 1}
                          onClick={() => handleMoveStage(idx, "down")}
                          className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-20 disabled:hover:text-slate-400 rounded-lg transition-colors cursor-pointer"
                          title="Di chuyển xuống"
                        >
                          <ChevronDown size={16} />
                        </button>

                        {isProtected ? (
                          <span
                            className="p-1 text-slate-300 ml-1 inline-flex items-center justify-center cursor-not-allowed"
                            title="Giai đoạn mặc định của hệ thống — không thể xóa"
                          >
                            <Lock size={14} />
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRemoveStage(idx)}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition-colors ml-1 cursor-pointer"
                            title="Xóa giai đoạn"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add New Stage Section */}
          <div className="bg-white/60 border border-white/80 rounded-2xl p-4 space-y-3 shadow-2xs backdrop-blur-xs">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                placeholder="Nhập tên giai đoạn mới..."
                className="flex-grow px-3.5 py-2.5 border border-slate-200/90 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 bg-white placeholder-slate-400 font-medium"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddStage();
                  }
                }}
              />
              <CustomButton
                type="button"
                onClick={handleAddStage}
                disabled={!effectiveNewStageColor}
                variant="primary"
                size="sm"
                icon={<Plus size={15} />}
                className="shrink-0"
              >
                Thêm
              </CustomButton>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider shrink-0">
                Màu sắc:
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {PREDEFINED_COLORS.map((color) => {
                  const isUsed = usedColors.has(color);
                  const isSelected = !isUsed && effectiveNewStageColor === color;

                  return (
                    <button
                      key={color}
                      type="button"
                      disabled={isUsed}
                      onClick={() => {
                        if (!isUsed) setNewStageColor(color);
                      }}
                      title={
                        isUsed
                          ? "Màu này đã được sử dụng"
                          : isSelected
                          ? "Màu đang chọn cho giai đoạn mới"
                          : "Chọn màu này"
                      }
                      className={`w-4 h-4 rounded-full transition-all ${
                        isUsed
                          ? "opacity-20 cursor-not-allowed"
                          : isSelected
                          ? "ring-2 ring-blue-500 ring-offset-1 scale-110 cursor-pointer"
                          : "hover:scale-125 cursor-pointer"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  );
                })}
              </div>
              {!effectiveNewStageColor && (
                <span className="text-[11px] font-medium text-amber-600">
                  Đã sử dụng hết bảng màu
                </span>
              )}
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 backdrop-blur-md flex items-center justify-end gap-2.5 sticky bottom-0 z-10 shrink-0">
          <CustomButton
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy
          </CustomButton>
          <CustomButton
            type="button"
            variant="primary"
            onClick={handleFormSubmit}
            isLoading={isSubmitting}
            icon={<Check size={16} />}
          >
            {initialTemplate ? "Lưu thay đổi" : "Tạo template"}
          </CustomButton>
        </div>
      </div>
    </div>,
    document.body
  );
}
