'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X, ArrowRight, User, BookCheck, LogOut, Bell } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/src/providers/AuthProvider';
import BrandLogo from '@/src/components/common/BrandLogo';
import userImage from '../../../public/user.png';

interface NavItem {
  label: string;
  href: string;
}

interface MobileMenuProps {
  navItems: NavItem[];
  isScrolled?: boolean;
}

export default function MobileMenu({ navItems }: MobileMenuProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const drawerContent = (
    <div
      className="fixed inset-0 z-[9999] lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu điều hướng di động"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={() => setIsOpen(false)}
      />

      {/* Panel Drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white text-slate-900 border-l border-slate-200 p-6 shadow-2xl z-[10000] flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-5 border-b border-slate-100">
            <BrandLogo variant="light" size="sm" href="/" onClick={() => setIsOpen(false)} />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Đóng menu"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Điều hướng di động" className="mt-5 flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === '/jobs' && pathname?.startsWith('/jobs'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between px-4 py-3.5 text-sm rounded-xl transition-all ${
                    isActive
                      ? 'bg-blue-50 text-[#0052cc] font-bold border border-blue-100'
                      : 'text-slate-700 font-semibold hover:text-[#0052cc] hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight className={`w-4 h-4 ${isActive ? 'text-[#0052cc]' : 'text-slate-400'}`} />
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Account & Actions */}
        <div className="flex flex-col gap-3 pt-5 mt-6 border-t border-slate-100">
          {user ? (
            <div className="space-y-2.5">
              {/* Account Header */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
                <Image
                  src={userImage}
                  alt="Ảnh đại diện người dùng"
                  width={80}
                  height={80}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-xs shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Tài khoản
                  </p>
                  <p className="text-sm font-bold text-slate-900 truncate">{user.email}</p>
                </div>
              </div>

              {/* Profile Link */}
              <Link
                href="/user/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200/80 text-sm font-semibold text-slate-700 hover:text-[#0052cc] hover:bg-blue-50/50 hover:border-blue-200 transition-all"
              >
                <User size={18} className="text-[#0052cc]" />
                <span>Hồ sơ của tôi</span>
              </Link>

              {/* Applied Jobs Link */}
              <Link
                href="/user/applications"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200/80 text-sm font-semibold text-slate-700 hover:text-[#0052cc] hover:bg-blue-50/50 hover:border-blue-200 transition-all"
              >
                <BookCheck size={18} className="text-[#0052cc]" />
                <span>Công việc đã ứng tuyển</span>
              </Link>

              {/* Notifications Link */}
              <Link
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200/80 text-sm font-semibold text-slate-700 hover:text-[#0052cc] hover:bg-blue-50/50 hover:border-blue-200 transition-all"
              >
                <Bell size={18} className="text-[#0052cc]" />
                <span>Thông báo của tôi</span>
              </Link>

              {/* Logout Button */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 h-11 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 text-sm font-bold transition-all cursor-pointer"
              >
                <LogOut size={16} />
                <span>Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center h-11 rounded-xl tc-brand-gradient text-white hover:opacity-95 text-sm font-bold shadow-md shadow-blue-600/20 transition-all"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center h-11 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-bold transition-all"
              >
                Tạo tài khoản ứng viên
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="lg:hidden">
      {/* Menu Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="p-2 rounded-xl transition-colors cursor-pointer text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80"
        aria-label="Mở menu điều hướng"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Slide-out Drawer via React Portal */}
      {isOpen && mounted && createPortal(drawerContent, document.body)}
    </div>
  );
}
