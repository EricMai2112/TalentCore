'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  CheckCheck,
  Calendar,
  Gift,
  Info,
  ChevronRight,
  FileText,
  Sparkles,
} from 'lucide-react';
import { useNotification } from '@/src/providers/NotificationProvider';
import {
  NotificationCategory,
  NotificationItem,
  NotificationType,
} from '@/src/features/notifications/types/notification.types';

interface NotificationDropdownProps {
  isScrolled?: boolean;
}

export default function NotificationDropdown({ isScrolled: _isScrolled }: NotificationDropdownProps) {
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead, isLoading } =
    useNotification();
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
    if (type === NotificationType.RE_ENGAGEMENT_INVITE) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-violet-500/20">
          <Sparkles size={15} />
        </div>
      );
    }
    if (type === NotificationType.CANDIDATE_HIRED) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-green-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/20">
          <Sparkles size={15} />
        </div>
      );
    }
    if (
      category === NotificationCategory.INTERVIEW ||
      type === NotificationType.INTERVIEW_SCHEDULED ||
      type === NotificationType.INTERVIEW_RESCHEDULED ||
      type === NotificationType.INTERVIEW_CANCEL_REQUESTED ||
      type === NotificationType.INTERVIEW_CANCEL_APPROVED
    ) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-violet-500/20">
          <Calendar size={15} />
        </div>
      );
    }
    if (
      category === NotificationCategory.OFFER ||
      type === NotificationType.OFFER_SENT ||
      type === NotificationType.OFFER_ACCEPTED ||
      type === NotificationType.OFFER_DECLINED
    ) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/20">
          <Gift size={15} />
        </div>
      );
    }
    if (type === NotificationType.STAGE_CHANGED) {
      return (
        <div className="w-8 h-8 rounded-xl tc-brand-gradient text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/20">
          <Sparkles size={15} />
        </div>
      );
    }
    if (category === NotificationCategory.CANDIDATE || type === NotificationType.CANDIDATE_REJECTED) {
      return (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/20">
          <FileText size={15} />
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-xl bg-slate-700 text-white flex items-center justify-center shrink-0 shadow-xs">
        <Info size={15} />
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
        aria-label="Thông báo"
        aria-expanded={isOpen}
        className={`relative rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center w-10 h-10 bg-[#f5f9fe] border border-[#dce8f5] hover:border-[#93c5fd] hover:bg-white text-[#1e3a5f] hover:text-[#0052cc] shadow-2xs ${
          isOpen ? 'ring-2 ring-cyan-500/25 border-[#0284c7] text-[#0052cc] bg-white' : ''
        }`}
        title="Thông báo"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <>
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-extrabold shadow-md shadow-rose-500/30 leading-none">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-rose-400 animate-ping opacity-75" />
          </>
        )}
      </button>

      {/* Popover Dropdown - Fixed centered on Mobile (<640px), Anchored right on Desktop */}
      {isOpen && (
        <div className="fixed inset-x-3 top-[68px] sm:absolute sm:inset-auto sm:right-0 sm:mt-2.5 sm:w-96 bg-white border border-[#dce8f5] rounded-2xl shadow-[0_24px_60px_rgba(11,31,58,0.16)] overflow-hidden z-50 flex flex-col">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-[#eef4fb] bg-[#f8fbff] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-[#0b1f3a]">Thông báo của bạn</h3>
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
                className="flex items-center gap-1 text-[11px] font-bold text-[#0052cc] hover:text-blue-700 transition-colors cursor-pointer"
              >
                <CheckCheck size={13} />
                <span>Đọc tất cả</span>
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex border-b border-slate-100 bg-white px-3 pt-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`pb-2 px-2.5 font-bold transition-colors cursor-pointer border-b-2 -mb-px ${
                activeTab === 'all'
                  ? 'border-[#0052cc] text-[#0052cc]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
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
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Chưa đọc ({unreadCount})
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
            {isLoading && safeNotifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Đang tải thông báo...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0052cc] flex items-center justify-center mb-2.5 border border-blue-100">
                  <Bell size={20} className="opacity-80" />
                </div>
                <p className="text-xs font-bold text-slate-800">
                  {activeTab === 'unread'
                    ? 'Bạn đã đọc hết mọi thông báo!'
                    : 'Chưa có thông báo nào'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 max-w-[240px]">
                  Các thông báo lịch phỏng vấn và trạng thái hồ sơ sẽ hiển thị tại đây.
                </p>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif._id}
                  onClick={() => handleItemClick(notif)}
                  className={`p-3.5 flex items-start gap-3 transition-all cursor-pointer group relative ${
                    !notif.isRead
                      ? 'bg-blue-50/50 border-l-[3px] border-l-[#0052cc] hover:bg-blue-50/80'
                      : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  {getCategoryIcon(notif.category, notif.type)}

                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          !notif.isRead ? 'text-[#0052cc]' : 'text-slate-400'
                        }`}
                      >
                        {notif.category === NotificationCategory.INTERVIEW
                          ? 'Phỏng vấn'
                          : notif.category === NotificationCategory.CANDIDATE
                          ? 'Ứng tuyển'
                          : notif.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {formatTimeAgo(notif.createdAt)}
                      </span>
                    </div>
                    <h4
                      className={`text-xs leading-snug line-clamp-1 ${
                        !notif.isRead
                          ? 'font-bold text-slate-900'
                          : 'font-semibold text-slate-700'
                      }`}
                    >
                      {notif.title}
                    </h4>
                    <p
                      className={`text-[11px] mt-1 line-clamp-2 leading-relaxed ${
                        !notif.isRead
                          ? 'text-slate-600 font-medium'
                          : 'text-slate-500 font-normal'
                      }`}
                    >
                      {notif.message}
                    </p>
                  </div>

                  {!notif.isRead && (
                    <div className="w-2 h-2 rounded-full bg-[#0052cc] ring-4 ring-blue-500/20 mt-1.5 shrink-0" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 border-t border-slate-100 bg-slate-50/70 text-center">
            <Link
              href="/notifications"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl text-xs font-bold text-[#0052cc] hover:bg-blue-50 transition-colors"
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
