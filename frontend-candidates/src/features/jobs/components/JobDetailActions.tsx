"use client";

import { useState } from "react";
import { Share2, Send, Clock } from "lucide-react";
import { toast } from "react-toastify";
import { CandidateJob } from "../types/job.types";
import { useAuth } from "@/src/providers/AuthProvider";
import ApplyModal from "./ApplyModal";

function isJobExpired(deadline?: string): boolean {
  if (!deadline) return false;
  return new Date() > new Date(deadline);
}

interface JobDetailHeaderActionsProps {
  job: CandidateJob;
}

export function JobDetailHeaderActions({ job }: JobDetailHeaderActionsProps) {
  const { user } = useAuth();
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const expired = isJobExpired(job.applicationDeadline);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleApplyClick = () => {
    if (expired) return;
    if (!user) {
      toast.warning("Vui lòng đăng nhập để ứng tuyển vị trí này.");
      return;
    }
    setIsApplyOpen(true);
  };

  return (
    <>
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl border border-[#dce8f5] bg-[#f5f9fe] hover:bg-white hover:border-[#93c5fd] text-[#1e3a5f] font-bold text-xs transition-all cursor-pointer"
        >
          <Share2 size={16} />
          <span>{copied ? "Đã chép link!" : "Chia sẻ"}</span>
        </button>

        <button
          type="button"
          disabled={expired}
          onClick={handleApplyClick}
          className={
            expired
              ? "inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-200 text-slate-500 font-bold text-sm cursor-not-allowed"
              : "inline-flex items-center gap-2 px-6 py-3 rounded-2xl tc-brand-gradient hover:opacity-95 text-white font-bold text-sm transition-all shadow-lg shadow-blue-600/30 active:scale-95 cursor-pointer"
          }
        >
          {expired ? <Clock size={16} /> : <Send size={16} />}
          <span>{expired ? "Đã quá hạn" : "Ứng tuyển ngay"}</span>
        </button>
      </div>

      <ApplyModal
        isOpen={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        job={job}
      />
    </>
  );
}

interface JobSidebarApplyButtonProps {
  job: CandidateJob;
}

export function JobSidebarApplyButton({ job }: JobSidebarApplyButtonProps) {
  const { user } = useAuth();
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const expired = isJobExpired(job.applicationDeadline);

  const handleApplyClick = () => {
    if (expired) return;
    if (!user) {
      toast.warning("Vui lòng đăng nhập để ứng tuyển vị trí này.");
      return;
    }
    setIsApplyOpen(true);
  };

  return (
    <>
      <div className="space-y-2.5 w-full">
        <button
          type="button"
          disabled={expired}
          onClick={handleApplyClick}
          className={
            expired
              ? "w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl bg-slate-200 text-slate-500 font-extrabold text-base cursor-not-allowed"
              : "w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl tc-brand-gradient hover:opacity-95 text-white font-extrabold text-base transition-all shadow-md shadow-blue-600/25 active:scale-95 cursor-pointer"
          }
        >
          {expired ? <Clock size={18} /> : <Send size={18} />}
          <span>{expired ? "Đã quá hạn" : "Ứng tuyển ngay vị trí này"}</span>
        </button>
      </div>

      <ApplyModal
        isOpen={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        job={job}
      />
    </>
  );
}
