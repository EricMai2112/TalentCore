"use client";

import { useState } from "react";
import { Building2, ChevronDown, Pencil, Trash2, User, Briefcase, Users } from "lucide-react";
import { Department, getManagerName } from "../types/department.types";

interface DepartmentCardProps {
  department: Department;
  memberCount: number;
  onEdit: () => void;
  onDelete: () => void;
}

export default function DepartmentCard({
  department,
  memberCount,
  onEdit,
  onDelete,
}: DepartmentCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const managerName = getManagerName(department.managerId);

  return (
    <div className="glass-card glass-card-hover rounded-3xl overflow-hidden transition-all">
      {/* Card Header — clickable để expand */}
      <div
        className="flex items-center gap-4 px-5 py-4 cursor-pointer select-none"
        onClick={() => setIsExpanded((p) => !p)}
      >
        {/* Icon */}
        <div className="w-10 h-10 rounded-2xl bg-[#eff8ff] border border-[#c3daf2]/80 flex items-center justify-center shrink-0 shadow-2xs">
          <Building2 size={18} className="text-[#0052cc]" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-[#0b1f3a] text-sm leading-snug">
            {department.name}
          </h3>
          <p className="text-xs text-[#5b728a] mt-0.5">
            {managerName ? (
              <>Trưởng phòng: <span className="font-semibold text-[#1e3a5f]">{managerName}</span></>
            ) : (
              <span className="italic text-[#5b728a]/80">Chưa có trưởng phòng</span>
            )}
            {" · "}
            <span>0 jobs</span>
            {" · "}
            <span>{memberCount} interviewers</span>
          </p>
        </div>

        {/* Chevron */}
        <ChevronDown
          size={16}
          className={`text-[#5b728a] shrink-0 transition-transform duration-200 ${
            isExpanded ? "rotate-180 text-[#0052cc]" : ""
          }`}
        />
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-[#dce8f5]/80 px-5 py-4 bg-[#f4f9ff]/70 backdrop-blur-xs space-y-4">
          {/* Detail grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-xs rounded-2xl px-4 py-3 border border-[#dce8f5] shadow-2xs">
              <User size={15} className="text-[#0052cc] shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-[#5b728a] uppercase tracking-wider">
                  Mã phòng ban
                </p>
                <p className="text-sm font-bold text-[#0b1f3a] font-mono">
                  {department.code}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-xs rounded-2xl px-4 py-3 border border-[#dce8f5] shadow-2xs">
              <Users size={15} className="text-[#0052cc] shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-[#5b728a] uppercase tracking-wider">
                  Thành viên
                </p>
                <p className="text-sm font-bold text-[#0b1f3a] tabular-nums">
                  {memberCount} người
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-xs rounded-2xl px-4 py-3 border border-[#dce8f5] shadow-2xs">
              <Briefcase size={15} className="text-[#0052cc] shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-[#5b728a] uppercase tracking-wider">
                  Trưởng phòng
                </p>
                <p className="text-sm font-bold text-[#0b1f3a] truncate">
                  {managerName ?? (
                    <span className="text-[#5b728a]/80 font-normal italic text-xs">
                      Chưa phân công
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#0052cc] hover:text-[#003d99] bg-white hover:bg-[#eff8ff] border border-[#c3daf2] rounded-xl transition-all shadow-2xs cursor-pointer"
            >
              <Pencil size={14} />
              Chỉnh sửa
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-white hover:bg-rose-50 border border-rose-200/70 rounded-xl transition-all shadow-2xs cursor-pointer"
            >
              <Trash2 size={14} />
              Xóa
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
