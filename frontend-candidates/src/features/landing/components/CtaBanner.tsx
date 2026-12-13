"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, UserPlus } from "lucide-react";
import ScrollReveal from "./ScrollReveal";

export default function CtaBanner() {
  return (
    <section className="w-full py-16 lg:py-20 bg-white overflow-hidden">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <ScrollReveal direction="zoom">
          <div className="relative overflow-hidden rounded-[24px] lg:rounded-[32px] tc-brand-gradient px-6 py-10 sm:px-12 sm:py-14 lg:py-16 text-white shadow-[0_28px_65px_-12px_rgba(0,82,204,0.34)]">
            {/* Semi-transparent decorative rings on the right (matching penciltest.ai .lp-cta-ring) */}
            <div className="pointer-events-none absolute -right-20 -top-24 w-[380px] h-[380px] rounded-full border-[36px] border-white/10" />
            <div className="pointer-events-none absolute right-10 -bottom-28 w-[300px] h-[300px] rounded-full bg-white/10" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Copy + 2 CTAs */}
              <div className="lg:col-span-8 text-left space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-extrabold uppercase tracking-[0.1em] text-cyan-100">
                  BỨT PHÁ SỰ NGHIỆP CÙNG TALENTCORE
                </span>
                <h2 className="text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.15] tracking-[-0.03em] text-white">
                  Sẵn sàng viết tiếp dấu ấn công nghệ tiếp theo của bạn?
                </h2>
                <p className="text-[16px] sm:text-[18px] leading-[1.65] text-blue-50/95 max-w-2xl">
                  Khám phá các vị trí kỹ sư phần mềm, AI, Cloud, Thiết kế sản phẩm và Quản trị dự án đang mở tuyển với quy trình xét duyệt minh bạch, nhanh chóng.
                </p>

                <div className="pt-3 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/jobs"
                    className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 rounded-[16px] bg-white text-[#0052cc] hover:bg-blue-50 font-extrabold text-[15px] shadow-[0_10px_26px_rgba(7,26,53,0.18)] hover:-translate-y-0.5 transition-all"
                  >
                    <span>Xem vị trí đang tuyển</span>
                    <ArrowRight size={17} />
                  </Link>

                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-[16px] bg-white/10 hover:bg-white/20 border border-white/40 text-white font-bold text-[15px] backdrop-blur-xs transition-all"
                  >
                    <UserPlus size={17} />
                    <span>Tạo tài khoản ứng viên</span>
                  </Link>
                </div>
              </div>

              {/* Right Floating 3D Mascot Emblem (hidden on small mobile like penciltest.ai) */}
              <div className="hidden sm:flex lg:col-span-4 items-center justify-center lg:justify-end">
                <div className="relative w-40 h-40 lg:w-48 lg:h-48 rounded-full bg-white p-2.5 shadow-[0_22px_50px_rgba(7,26,53,0.28)] ring-8 ring-white/20 animate-tc-float flex items-center justify-center overflow-hidden">
                  <div className="relative w-full h-full rounded-full overflow-hidden">
                    <Image
                      src="/images/landing/talentcore-ai-mascot.jpg"
                      alt="TalentCore AI Mascot"
                      fill
                      sizes="192px"
                      className="object-contain scale-105"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
