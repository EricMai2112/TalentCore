'use client';

import React, { useState, useEffect } from 'react';
import { RotateCw, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function TopbarReloadButton() {
  const router = useRouter();
  const [isReloading, setIsReloading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  useEffect(() => {
    // Set initial formatted time on client mount
    const updateTime = () => {
      const now = new Date();
      setLastUpdated(
        now.toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };

    updateTime();
  }, []);

  const handleReload = () => {
    if (isReloading) return;
    setIsReloading(true);

    // Update timestamp immediately
    const now = new Date();
    setLastUpdated(
      now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );

    // Refresh route and then reload window for deep refresh
    router.refresh();
    setTimeout(() => {
      window.location.reload();
    }, 250);
  };

  return (
    <div className="flex items-center gap-2">
      {/* Last Updated Timestamp Pill */}
      {lastUpdated && (
        <div
          title="Thời gian dữ liệu được cập nhật lần cuối"
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/55 hover:bg-white/75 border border-white/80 backdrop-blur-md text-[11px] font-semibold text-[#3b526b] shadow-2xs transition-all cursor-default"
        >
          <Clock size={12} className="text-[#0052cc]" />
          <span className="text-[10px] text-[#5b728a] font-medium">Cập nhật:</span>
          <span className="font-mono text-[#0b1f3a] font-bold">{lastUpdated}</span>
        </div>
      )}

      {/* Full Page Reload Button */}
      <button
        type="button"
        onClick={handleReload}
        disabled={isReloading}
        className={`relative p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center border shadow-2xs backdrop-blur-md ${
          isReloading
            ? 'bg-white/95 text-[#0052cc] border-[#0284c7] ring-4 ring-sky-500/15'
            : 'bg-white/55 hover:bg-white/85 text-[#0052cc] hover:text-[#0284c7] border-[#0052cc]/30 hover:border-[#0284c7]/60'
        }`}
        title="Tải lại toàn bộ dữ liệu trang"
      >
        <RotateCw
          size={18}
          className={`transition-transform duration-700 ${
            isReloading ? 'animate-spin text-[#0052cc]' : 'hover:rotate-180'
          }`}
        />
      </button>
    </div>
  );
}
