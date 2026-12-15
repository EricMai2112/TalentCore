'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  CheckCheck,
  FileText,
  UserCheck,
  Users,
  Calendar,
  Gift,
  Info,
  ChevronRight,
  ExternalLink,
  X,
} from 'lucide-react';
import { useNotifications } from '@/src/providers/NotificationProvider';
import {
  NotificationCategory,
  NotificationItem,
  NotificationType,
} from '@/src/features/notifications/types/notification.types';

const CATEGORY_LABELS: Record<string, string> = {
  JD: 'Tin tuyển dụng',
  RECRUITMENT: 'Tuyển dụng',
  CANDIDATE: 'Ứng viên',
  INTERVIEW: 'Phỏng vấn',
  OFFER: 'Offer',
  SYSTEM: 'Hệ thống',
};

const getCategoryLabel = (category: NotificationCategory | string) =>
  CATEGORY_LABELS[String(category)] || String(category);

export default function NotificationDropdown() {
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead, isLoading } =
    useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  const filteredNotifications =
    activeTab === 'unread'
      ? safeNotifications.filter((n) => !n.isRead)
      : safeNotifications;

  const handleItemClick = async (notif: NotificationItem) => {
    if (!notif.isRead) {
      await markAsRead(notif._id);
    }
    setIsOpen(false);
    if (notif.actionUrl) {
      router.push(notif.actionUrl);
    }
  };

  const getCategoryIcon = (category: NotificationCategory, type: NotificationType) => {
    if (type === NotificationType.JD_APPROVED) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shrink-0 shadow-xs">
          <CheckCheck size={16} />
        </div>
      );
    }
    if (type === NotificationType.JD_REJECTED) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-500 to-red-400 text-white flex items-center justify-center shrink-0 shadow-xs">
          <X size={16} />
        </div>
      );
    }
    if (type === NotificationType.DEPARTMENT_REVIEW || type === NotificationType.STAGE_DEPARTMENT_REVIEW) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-400 text-white flex items-center justify-center shrink-0 shadow-xs">
          <UserCheck size={16} />
        </div>
      );
    }
    if (category === NotificationCategory.JD || category === NotificationCategory.RECRUITMENT) {
      return (
        <div className="w-8 h-8 rounded-xl tc-brand-gradient text-white flex items-center justify-center shrink-0 shadow-xs">
          <FileText size={16} />
        </div>
      );
    }
    if (category === NotificationCategory.CANDIDATE) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shrink-0 shadow-xs">
          <Users size={16} />
        </div>
      );
    }
    if (category === NotificationCategory.INTERVIEW) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#0284c7] to-[#06b6d4] text-white flex items-center justify-center shrink-0 shadow-xs">
          <Calendar size={16} />
        </div>
      );
    }
    if (category === NotificationCategory.OFFER) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center shrink-0 shadow-xs">
          <Gift size={16} />
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-slate-500 to-slate-400 text-white flex items-center justify-center shrink-0 shadow-xs">
        <Info size={16} />
      </div>
    );
  };

  const formatTimeAgo = (dateStr: string) => {
    try {
      const now = new Date().getTime();
      const past = new Date(dateStr).getTime();
      const diffMs = now - past;
      const diffMin = Math.floor(diffMs / 60000);
      if (diffMin < 1) return 'Vừa xong';
      if (diffMin < 60) return `${diffMin} phút trước`;
      const diffHour = Math.floor(diffMin / 60);
      if (diffHour < 24) return `${diffHour} giờ trước`;
      const diffDay = Math.floor(diffHour / 24);
      if (diffDay < 7) return `${diffDay} ngày trước`;
      return new Date(dateStr).toLocaleDateString('vi-VN');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center border shadow-2xs ${
          isOpen
            ? 'bg-white/95 text-[#0052cc] border-[#0284c7] ring-4 ring-sky-500/15'
            : 'bg-white/55 hover:bg-white/85 text-[#0052cc] hover:text-[#0284c7] border-[#0052cc]/30 hover:border-[#0284c7]/60 backdrop-blur-md'
        }`}
        title="Thông báo"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <>
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-black shadow-2xs leading-none">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-rose-400 animate-ping opacity-75" />
          </>
        )}
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-16 sm:top-auto sm:mt-2 sm:w-96 bg-white/95 backdrop-blur-2xl border border-white/85 rounded-2xl shadow-2xl shadow-[#0284c7]/15 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150 flex flex-col">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-[#dce8f5]/70 bg-white/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#0b1f3a]">Thông báo</h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold border border-rose-200">
                  {unreadCount} mới
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllAsRead()}
                className="flex items-center gap-1 text-[11px] font-bold text-[#0052cc] hover:text-[#003d99] transition-colors cursor-pointer"
              >
                <CheckCheck size={13} />
                <span>Đọc tất cả</span>
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex border-b border-[#dce8f5]/70 bg-sky-50/40 px-3 pt-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`pb-2 px-2.5 font-bold transition-colors cursor-pointer border-b-2 -mb-px ${
                activeTab === 'all'
                  ? 'border-[#0052cc] text-[#0052cc]'
                  : 'border-transparent text-[#5b728a] hover:text-[#0b1f3a]'
              }`}
            >
              Tất cả ({safeNotifications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('unread')}
              className={`pb-2 px-2.5 font-bold transition-colors cursor-pointer border-b-2 -mb-px ${
                activeTab === 'unread'
                  ? 'border-[#0052cc] text-[#0052cc]'
                  : 'border-transparent text-[#5b728a] hover:text-[#0b1f3a]'
              }`}
            >
              Chưa đọc ({unreadCount})
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-[#dce8f5]/60">
            {isLoading && notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#5b728a]">
                Đang tải thông báo...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0052cc] flex items-center justify-center mb-2">
                  <Bell size={22} className="opacity-70" />
                </div>
                <p className="text-xs font-bold text-[#0b1f3a]">
                  {activeTab === 'unread'
                    ? 'Bạn đã đọc hết mọi thông báo!'
                    : 'Chưa có thông báo nào'}
                </p>
                <p className="text-[11px] text-[#5b728a] mt-0.5">
                  Các thông báo JD và ứng viên mới sẽ hiển thị tại đây.
                </p>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif._id}
                  onClick={() => handleItemClick(notif)}
                  className={`p-3.5 flex items-start gap-3 transition-all cursor-pointer group relative ${
                    !notif.isRead
                      ? 'bg-gradient-to-r from-sky-50/95 via-sky-50/50 to-white/95 border-l-[4px] border-l-[#0052cc] shadow-xs hover:bg-sky-100/70'
                      : 'bg-white/45 hover:bg-white/85'
                  }`}
                >
                  {/* Category icon */}
                  {getCategoryIcon(notif.category, notif.type)}

                  {/* Body */}
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          !notif.isRead ? 'text-[#0052cc]' : 'text-[#5b728a]'
                        }`}
                      >
                        {getCategoryLabel(notif.category)}
                      </span>
                      <span className="text-[10px] text-[#5b728a] font-medium">
                        {formatTimeAgo(notif.createdAt)}
                      </span>
                    </div>
                    <h4
                      className={`text-xs leading-snug line-clamp-1 ${
                        !notif.isRead
                          ? 'font-black text-[#0b1f3a]'
                          : 'font-semibold text-[#1e3a5f]'
                      }`}
                    >
                      {notif.title}
                    </h4>
                    <p
                      className={`text-[11px] mt-1 line-clamp-2 leading-relaxed ${
                        !notif.isRead
                          ? 'text-[#3b526b] font-medium'
                          : 'text-[#5b728a] font-normal'
                      }`}
                    >
                      {notif.message}
                    </p>
                  </div>

                  {/* Unread indicator */}
                  {!notif.isRead && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#0052cc] ring-4 ring-sky-400/30 animate-pulse mt-1 shrink-0 shadow-xs" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 border-t border-[#dce8f5]/70 bg-white/80 text-center">
            <Link
              href="/notifications"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 px-3 rounded-xl text-xs font-bold text-[#0052cc] hover:bg-sky-50/80 transition-colors"
            >
              <span>Xem tất cả thông báo</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
