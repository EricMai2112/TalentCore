"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/src/providers/AuthProvider';
import { LogOut, User, ChevronDown, BookCheck, Bell, ArrowRight, Sparkles } from 'lucide-react';
import MobileMenu from './MobileMenu';
import NotificationDropdown from './NotificationDropdown';
import BrandLogo from '@/src/components/common/BrandLogo';
import userImage from '../../../public/user.png';
import Image from 'next/image';

export default function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const accountDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 10);

      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
        setScrollProgress(pct);
      } else {
        setScrollProgress(0);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const navItems = [
    { label: 'Về chúng tôi', href: '/#about' },
    { label: 'Hệ sinh thái', href: '/#products' },
    { label: 'Văn hóa', href: '/#careers' },
    { label: 'Tuyển dụng', href: '/jobs' },
    { label: 'Tin tức', href: '/#news' },
    { label: 'Hỏi đáp', href: '/#faq' },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 border-b ${
          isScrolled
            ? 'border-[#dce8f5] bg-white/95 backdrop-blur-md shadow-[0_6px_24px_-8px_rgba(11,31,58,0.08)]'
            : 'border-[#e6eff8] bg-white/94 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex max-w-[1240px] h-16 lg:h-[73px] items-center justify-between px-4 sm:px-5 gap-4">
          {/* Brand Logo */}
          <BrandLogo variant="light" size="md" href="/" className="shrink-0" />

          {/* Desktop Navigation */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-1 xl:gap-2 text-[14.5px] font-medium"
          >
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === '/jobs' && pathname?.startsWith('/jobs'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 transition-colors duration-150 whitespace-nowrap rounded-xl ${
                    isActive
                      ? 'text-[#0052cc] font-bold bg-[#eff8ff]'
                      : 'text-[#1e3a5f] hover:text-[#0052cc] hover:bg-[#f5f9fe]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="hidden lg:flex items-center gap-3.5 shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                <NotificationDropdown isScrolled={isScrolled} />
                <div className="relative" ref={accountDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2.5 rounded-full pl-1.5 pr-3.5 py-1.5 text-sm bg-[#f5f9fe] border border-[#dce8f5] hover:border-[#93c5fd] hover:bg-white text-[#0b1f3a] transition-all duration-200 cursor-pointer"
                  >
                    <Image
                      src={userImage}
                      alt="Ảnh đại diện người dùng"
                      width={80}
                      height={80}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-white shadow-xs shrink-0"
                    />
                    <span className="max-w-[130px] truncate font-semibold text-[#1e3a5f] text-xs">
                      {user.email}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`text-[#5b728a] transition-transform duration-200 ${
                        dropdownOpen ? 'rotate-180 text-[#0052cc]' : ''
                      }`}
                    />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2.5 w-56 rounded-2xl shadow-xl shadow-slate-900/10 py-1.5 z-50 bg-white border border-[#dce8f5]">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#5b728a]">
                          Tài khoản ứng viên
                        </p>
                        <p className="text-xs font-bold truncate text-[#0b1f3a] mt-0.5">
                          {user.email}
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          href="/user/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#1e3a5f] hover:bg-[#eff8ff] hover:text-[#0052cc] transition-colors"
                        >
                          <User size={15} className="text-[#5b728a]" />
                          <span>Hồ sơ của tôi</span>
                        </Link>

                        <Link
                          href="/user/applications"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#1e3a5f] hover:bg-[#eff8ff] hover:text-[#0052cc] transition-colors"
                        >
                          <BookCheck size={15} className="text-[#5b728a]" />
                          <span>Công việc đã ứng tuyển</span>
                        </Link>

                        <Link
                          href="/notifications"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#1e3a5f] hover:bg-[#eff8ff] hover:text-[#0052cc] transition-colors"
                        >
                          <Bell size={15} className="text-[#5b728a]" />
                          <span>Thông báo của tôi</span>
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          type="button"
                          onClick={logout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <LogOut size={15} />
                          <span>Đăng xuất</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  href="/login"
                  className="text-[14.5px] font-semibold text-[#1e3a5f] hover:text-[#0052cc] transition-colors whitespace-nowrap px-2 py-1.5"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/jobs"
                  className="inline-flex items-center justify-center gap-2 rounded-full tc-btn-primary font-bold whitespace-nowrap min-h-[43px] px-5 text-[14px]"
                >
                  <span>Khám phá việc làm</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="flex lg:hidden items-center gap-2">
            {user && <NotificationDropdown isScrolled={isScrolled} />}
            <MobileMenu navItems={navItems} isScrolled={isScrolled} />
          </div>
        </div>

        {/* 3px Scroll Progress Bar along bottom edge of Header */}
        <div className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-[3px] bg-transparent overflow-hidden">
          <div
            className="h-full tc-brand-gradient transition-[width] duration-100 ease-out shadow-[0_0_10px_rgba(6,182,212,0.65)]"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      {/* Non-sticky Promo Announcement Strip on Homepage */}
      {pathname === '/' && (
        <div className="w-full bg-gradient-to-r from-[#0052cc] via-[#4f46e5] to-[#06b6d4] text-white text-xs sm:text-[13px] font-semibold py-2 px-4 text-center">
          <Link
            href="/jobs"
            className="inline-flex flex-wrap items-center justify-center gap-1.5 hover:opacity-95 transition-opacity"
          >
            <Sparkles size={14} className="text-cyan-200 shrink-0" />
            <span className="tracking-wide uppercase font-bold text-[11px] sm:text-xs">
              ĐỢT TUYỂN DỤNG CÔNG NGHỆ TALENTCORE 2026 ĐANG MỞ.
            </span>
            <span className="underline underline-offset-2 font-extrabold inline-flex items-center gap-1">
              Ứng tuyển ngay! <ArrowRight size={13} />
            </span>
          </Link>
        </div>
      )}
    </>
  );
}
