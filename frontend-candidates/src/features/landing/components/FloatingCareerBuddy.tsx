"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, ArrowRight } from "lucide-react";

const STORAGE_KEY = "tc_career_buddy_dismissed";

export default function FloatingCareerBuddy() {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved !== "1") {
        setDismissed(false);
      }
    } catch {
      setDismissed(false);
    }
  }, []);

  const handleClose = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  if (dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-30 w-[164px] sm:w-[196px] select-none">
      {/* Dismiss button */}
      <button
        type="button"
        onClick={handleClose}
        aria-label="Đóng thẻ tuyển dụng nhanh"
        className="absolute -top-3 -right-1 z-20 w-7 h-7 rounded-full bg-slate-200/95 hover:bg-slate-300 text-[#0b1f3a] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
      >
        <X size={14} className="stroke-[2.5]" />
      </button>

      {/* Mascot peeking above tilted card */}
      <div className="relative mx-auto -mb-3 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border-2 border-[#bae6fd] shadow-md flex items-center justify-center z-10 animate-tc-float overflow-hidden">
        <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden">
          <Image
            src="/images/landing/talentcore-ai-mascot.jpg"
            alt="TalentCore Buddy"
            fill
            sizes="64px"
            className="object-contain scale-105"
          />
        </div>
      </div>

      {/* Tilted Signboard Card (matching penciltest.ai .lp-buddy) */}
      <div className="-rotate-2 rounded-[16px] bg-white border-[2.5px] border-[#06b6d4] p-3 pt-4 text-center shadow-[0_14px_30px_rgba(11,31,58,0.2)] animate-tc-pulse-ring">
        <p className="text-[11.5px] sm:text-xs font-extrabold text-[#0b1f3a] leading-snug">
          TalentCore đang mở đợt tuyển dụng Kỹ sư 2026!
        </p>
        <Link
          href="/jobs"
          className="mt-2 inline-flex items-center justify-center gap-1 w-full py-1.5 px-3 rounded-full tc-btn-primary text-[11.5px] font-extrabold"
        >
          <span>Ứng tuyển</span>
          <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}
