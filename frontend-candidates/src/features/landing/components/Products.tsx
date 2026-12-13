"use client";

import Link from "next/link";
import {
  ArrowRight,
  Check,
  Sparkles,
  ShieldCheck,
  Server,
  BarChart3,
  Users,
  Lock,
  Activity,
  Award,
} from "lucide-react";
import ScrollReveal from "./ScrollReveal";

export default function Products() {
  return (
    <section
      id="products"
      className="relative w-full py-20 lg:py-28 tc-pat-grid border-b border-[#e6eff8] overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #eff8ff 0%, #f7fbff 50%, #eef4ff 100%)",
      }}
    >
      <div className="relative z-10 mx-auto max-w-[1180px] px-4 sm:px-6">
        {/* Centered Section Header */}
        <ScrollReveal direction="up" className="mx-auto max-w-[820px] text-center mb-14 lg:mb-16">
          <span className="inline-block text-[13.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284c7]">
            HỆ SINH THÁI SẢN PHẨM &amp; GIÁ TRỊ CỐT LÕI
          </span>
          <h2 className="mt-3 text-[30px] sm:text-[40px] lg:text-[46px] font-extrabold text-[#0b1f3a] leading-[1.15] tracking-[-0.03em]">
            Hệ sinh thái công nghệ TalentCore{" "}
            <span className="text-[#0052cc]">gồm những gì?</span>
          </h2>
          <p className="mt-4 text-[16.5px] sm:text-[18px] leading-[1.65] text-[#3b526b]">
            Bốn trụ cột giải pháp công nghệ lõi kết hợp cùng văn hóa kỹ thuật chuẩn mực giúp doanh nghiệp tăng tốc chuyển đổi số an toàn, thông minh và bền vững.
          </p>
        </ScrollReveal>

        {/* 4 Large Zig-Zag Feature Cards (Pencil Blueprint) */}
        <div className="flex flex-col gap-8 lg:gap-10">
          {/* ==============================================================
              CARD 01: TalentHRM (Copy Left - Layered Mockup Right)
              ============================================================== */}
          <ScrollReveal direction="left">
            <div className="tc-card-lg rounded-[24px] lg:rounded-[32px] p-6 sm:p-10 lg:p-[52px]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Copy Left */}
                <div className="lg:col-span-5 text-left space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#dff2fe] text-[#0052cc] text-[13.5px] font-extrabold">
                    <span>01</span>
                    <span>•</span>
                    <span>HR Tech &amp; AI Matching</span>
                  </div>
                  <h3 className="text-[26px] sm:text-[32px] lg:text-[35px] font-extrabold text-[#0b1f3a] leading-[1.2] tracking-[-0.02em]">
                    TalentHRM — Quản trị nhân sự &amp; Tuyển dụng AI
                  </h3>
                  <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#3b526b]">
                    Tự động hóa toàn diện quy trình thu hút nhân tài, bóc tách CV thông minh và đối sánh năng lực ứng viên theo thời gian thực với độ chính xác vượt trội.
                  </p>
                  <ul className="space-y-2.5 pt-1 text-[14.5px] font-semibold text-[#1e3a5f]">
                    <li className="flex items-center gap-2.5">
                      <Check size={16} className="text-[#06b6d4] stroke-[2.75] shrink-0" />
                      <span>AI CV Parsing &amp; chấm điểm độ phù hợp tức thì</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check size={16} className="text-[#06b6d4] stroke-[2.75] shrink-0" />
                      <span>Quản lý lịch phỏng vấn &amp; Offer Letter khép kín</span>
                    </li>
                  </ul>
                  <div className="pt-3">
                    <Link
                      href="/jobs"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-[14px] tc-btn-primary text-xs sm:text-[13.5px] font-extrabold uppercase tracking-wide"
                    >
                      <span>TRẢI NGHIỆM ỨNG TUYỂN NGAY</span>
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>

                {/* Art Right: Vector Canvas + Overlapping Floating UI Evaluation Card */}
                <div className="lg:col-span-7 relative pb-8 sm:pb-10">
                  <div className="relative rounded-[24px] bg-gradient-to-br from-[#dff2fe] via-[#eff8ff] to-[#e0e7ff] border border-[#c7e2fb] p-6 sm:p-8 min-h-[270px] overflow-hidden">
                    {/* Top badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-white text-[#0052cc] text-xs font-extrabold shadow-xs">
                      <span className="w-2 h-2 rounded-full bg-[#06b6d4] animate-ping" />
                      <span>Đang phân tích hồ sơ AI</span>
                    </div>

                    {/* Crisp SVG Vector Nodes Illustration */}
                    <svg
                      viewBox="0 0 420 180"
                      className="w-full h-auto mt-3"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle cx="88" cy="86" r="46" fill="#FFFFFF" fillOpacity="0.85" stroke="#93C5FD" strokeWidth="2" />
                      <circle cx="88" cy="74" r="14" fill="#0284C7" fillOpacity="0.2" stroke="#0052CC" strokeWidth="2" />
                      <path d="M64 110C68 96 108 96 112 110" stroke="#0052CC" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M136 86C180 86 195 45 245 45" stroke="#06B6D4" strokeWidth="2.2" strokeDasharray="5 5" />
                      <path d="M136 86C185 86 200 122 250 122" stroke="#0052CC" strokeWidth="2.2" />
                      <rect x="245" y="22" width="145" height="46" rx="12" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
                      <circle cx="268" cy="45" r="10" fill="#E0F2FE" />
                      <rect x="286" y="37" width="84" height="6" rx="3" fill="#0052CC" />
                      <rect x="286" y="49" width="56" height="5" rx="2.5" fill="#94A3B8" />
                    </svg>
                  </div>

                  {/* Overlapping Floating UI Preview Card (Bottom-Right) */}
                  <div className="relative sm:absolute sm:right-4 sm:-bottom-2 mt-[-36px] sm:mt-0 sm:w-[68%] rounded-[18px] bg-white border border-[#dce8f5] p-4 sm:p-5 shadow-[0_24px_50px_rgba(11,31,58,0.14)] animate-tc-float text-left">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg tc-brand-gradient text-white flex items-center justify-center font-extrabold text-xs">
                          AI
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-[#0b1f3a]">
                            Đánh giá độ phù hợp vị trí
                          </p>
                          <p className="text-[11px] text-[#5b728a]">
                            Senior Fullstack Engineer
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                        Match 96%
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between px-3 py-2 rounded-xl border-[1.5px] border-[#06b6d4] bg-[#effaff] font-bold text-[#0052cc]">
                        <span>✓ Kiến trúc Microservices &amp; TypeScript</span>
                        <span>Xuất sắc</span>
                      </div>
                      <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-[#e6eff8] bg-[#f8fbff] font-medium text-[#3b526b]">
                        <span>✓ Kinh nghiệm vận hành hệ thống lớn</span>
                        <span className="text-[#0284c7] font-bold">Đạt chuẩn</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* ==============================================================
              CARD 02: TC Cloud (Reversed: Architecture Stepper Left - Copy Right)
              ============================================================== */}
          <ScrollReveal direction="right">
            <div className="tc-card-lg rounded-[24px] lg:rounded-[32px] p-6 sm:p-10 lg:p-[52px]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Art Left: Cloud Architecture Vertical Stepper Mockup */}
                <div className="lg:col-span-7 order-2 lg:order-1">
                  <div className="rounded-[24px] bg-white border border-[#dce8f5] p-6 sm:p-7 shadow-[0_24px_50px_rgba(11,31,58,0.07)] text-left">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#eef4fb]">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5b728a]">
                          Hạ tầng Đám mây Đa vùng
                        </span>
                        <h4 className="text-base sm:text-lg font-extrabold text-[#0b1f3a]">
                          TC Cloud Cluster · HN &amp; HCM
                        </h4>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#eff8ff] border border-[#bae6fd] text-xs font-extrabold text-[#0052cc]">
                        Uptime hiện tại: 99.99%
                      </span>
                    </div>

                    {/* 4-Stage Vertical Stepper */}
                    <div className="space-y-4">
                      {/* Step 1: Done */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-7 h-7 rounded-full bg-[#06b6d4] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                          <Check size={15} className="stroke-[2.8]" />
                        </div>
                        <div className="flex-1 flex items-center justify-between gap-2 pb-3 border-b border-[#f1f6fc]">
                          <div>
                            <p className="text-sm font-extrabold text-[#0b1f3a]">
                              Cụm Kubernetes Tự động Mở rộng
                            </p>
                            <p className="text-xs text-[#5b728a]">
                              Cân bằng tải thông minh đa vùng miền
                            </p>
                          </div>
                          <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                            Hoạt động
                          </span>
                        </div>
                      </div>

                      {/* Step 2: Done */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-7 h-7 rounded-full bg-[#06b6d4] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                          <Check size={15} className="stroke-[2.8]" />
                        </div>
                        <div className="flex-1 flex items-center justify-between gap-2 pb-3 border-b border-[#f1f6fc]">
                          <div>
                            <p className="text-sm font-extrabold text-[#0b1f3a]">
                              Sao lưu &amp; Phục hồi Thảm họa Tức thì
                            </p>
                            <p className="text-xs text-[#5b728a]">
                              Mã hóa đầu cuối AES-256 &amp; Multi-AZ Snapshot
                            </p>
                          </div>
                          <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                            Đã đồng bộ
                          </span>
                        </div>
                      </div>

                      {/* Step 3: Current Active with Progress */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-7 h-7 rounded-full bg-white border-[3px] border-[#0052cc] flex items-center justify-center shrink-0 mt-0.5">
                          <span className="w-2 h-2 rounded-full bg-[#06b6d4] animate-ping" />
                        </div>
                        <div className="flex-1 p-3.5 rounded-2xl bg-[#f4f9ff] border border-[#c7e2fb]">
                          <div className="flex items-center justify-between text-xs font-extrabold text-[#0052cc] mb-1.5">
                            <span>Cụm GPU Huấn luyện &amp; Suy luận AI</span>
                            <span>Hiệu suất 84%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-white overflow-hidden border border-[#dce8f5]">
                            <div className="h-full w-[84%] tc-brand-gradient rounded-full" />
                          </div>
                        </div>
                      </div>

                      {/* Step 4: Next */}
                      <div className="flex items-center gap-3.5 opacity-80">
                        <div className="w-7 h-7 rounded-full bg-[#eef4fb] text-[#5b728a] flex items-center justify-center shrink-0 text-xs font-extrabold">
                          4
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#3b526b]">
                            Mạng phân phối nội dung Edge CDN Toàn cầu (20+ Quốc gia)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Copy Right */}
                <div className="lg:col-span-5 order-1 lg:order-2 text-left space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#dff2fe] text-[#0052cc] text-[13.5px] font-extrabold">
                    <span>02</span>
                    <span>•</span>
                    <span>Cloud Infrastructure</span>
                  </div>
                  <h3 className="text-[26px] sm:text-[32px] lg:text-[35px] font-extrabold text-[#0b1f3a] leading-[1.2] tracking-[-0.02em]">
                    TC Cloud — Hạ tầng đám mây linh hoạt &amp; tối ưu
                  </h3>
                  <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#3b526b]">
                    Hệ sinh thái điện toán đám mây hiệu năng cao được thiết kế chuyên biệt cho doanh nghiệp số, đảm bảo độ sẵn sàng 99.99% và tối ưu đến 35% chi phí vận hành hạ tầng.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f5f9fe] border border-[#dce8f5] text-xs font-bold text-[#1e3a5f]">
                      <Server size={14} className="text-[#0284c7]" />
                      Auto-Scaling K8s
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f5f9fe] border border-[#dce8f5] text-xs font-bold text-[#1e3a5f]">
                      <Activity size={14} className="text-[#06b6d4]" />
                      Giám sát Real-time
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* ==============================================================
              CARD 03: DataCore AI (Copy Left - 3-Pane Workspace Mockup Right)
              ============================================================== */}
          <ScrollReveal direction="left">
            <div className="tc-card-lg rounded-[24px] lg:rounded-[32px] p-6 sm:p-10 lg:p-[52px]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Copy Left */}
                <div className="lg:col-span-5 text-left space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#dff2fe] text-[#0052cc] text-[13.5px] font-extrabold">
                    <span>03</span>
                    <span>•</span>
                    <span>Big Data &amp; Enterprise AI</span>
                  </div>
                  <h3 className="text-[26px] sm:text-[32px] lg:text-[35px] font-extrabold text-[#0b1f3a] leading-[1.2] tracking-[-0.02em]">
                    DataCore AI — Phân tích dữ liệu &amp; Ra quyết định thông minh
                  </h3>
                  <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#3b526b]">
                    Hợp nhất nguồn dữ liệu phân tán và ứng dụng các mô hình học sâu (Deep Learning / LLM) để dự báo xu hướng kinh doanh, cá nhân hóa trải nghiệm khách hàng theo thời gian thực.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f5f9fe] border border-[#dce8f5] text-xs font-bold text-[#1e3a5f]">
                      <BarChart3 size={14} className="text-[#0052cc]" />
                      1.4M+ sự kiện/giây
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f5f9fe] border border-[#dce8f5] text-xs font-bold text-[#1e3a5f]">
                      <Sparkles size={14} className="text-[#7c3aed]" />
                      Trợ lý AI Copilot
                    </span>
                  </div>
                </div>

                {/* Art Right: 3-Column Analytics Studio UI Mockup */}
                <div className="lg:col-span-7">
                  <div className="rounded-[24px] bg-white border border-[#dce8f5] overflow-hidden shadow-[0_24px_50px_rgba(11,31,58,0.08)] text-left">
                    {/* Top Bar */}
                    <div className="px-4 py-3 bg-[#f5f9fe] border-b border-[#dce8f5] flex items-center justify-between text-xs">
                      <span className="font-extrabold text-[#0b1f3a]">
                        DataCore Studio · Dự báo Tăng trưởng
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#cfe5fa] font-bold text-[#0284c7]">
                        Live Stream • 12ms
                      </span>
                    </div>

                    {/* 3-Column Workspace */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-[#e6eff8]">
                      {/* Mini Left Sidebar */}
                      <div className="sm:col-span-3 p-3.5 space-y-1.5 bg-[#fbfdff]">
                        <div className="px-2.5 py-1.5 rounded-lg tc-brand-gradient text-white text-[11px] font-extrabold">
                          Dự báo AI
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#5b728a]">
                          Data Lake
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#5b728a]">
                          ETL Pipelines
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#5b728a]">
                          Realtime BI
                        </div>
                      </div>

                      {/* Middle Chart Area */}
                      <div className="sm:col-span-5 p-4 space-y-3">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs font-bold text-[#5b728a]">Hiệu suất chuyển đổi</span>
                          <span className="text-sm font-extrabold text-emerald-600">+38.4%</span>
                        </div>
                        <svg viewBox="0 0 220 90" className="w-full h-auto" fill="none">
                          <defs>
                            <linearGradient id="dcArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.32" />
                              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M5 75 C40 68, 65 45, 100 50 C135 55, 165 20, 215 12 L215 85 L5 85 Z"
                            fill="url(#dcArea)"
                          />
                          <path
                            d="M5 75 C40 68, 65 45, 100 50 C135 55, 165 20, 215 12"
                            stroke="#0052CC"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                          <circle cx="165" cy="24" r="4.5" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="2" />
                        </svg>
                        <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#5b728a]">
                          <span>Q1</span>
                          <span>Q2</span>
                          <span>Q3</span>
                          <span className="text-[#0052cc] font-extrabold">Q4 Dự báo</span>
                        </div>
                      </div>

                      {/* Right AI Insight Panel */}
                      <div className="sm:col-span-4 p-4 bg-[#f8fbff] space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0052cc]">
                          <Sparkles size={13} />
                          <span>AI Giải thích</span>
                        </div>
                        <p className="text-[11.5px] leading-relaxed text-[#3b526b]">
                          Mô hình phát hiện nhu cầu mở rộng Cloud tăng mạnh tại nhóm doanh nghiệp Tài chính &amp; Bán lẻ.
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          <span className="px-2 py-0.5 rounded-md bg-[#dff2fe] text-[#0052cc] text-[10px] font-bold">
                            LLM Agent
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#ede9fe] text-[#6d28d9] text-[10px] font-bold">
                            Anomaly 0.01%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* ==============================================================
              CARD 04: SecureCore & 5 Core Values (Reversed: 2x2 Bento Left - Copy Right)
              ============================================================== */}
          <ScrollReveal direction="right">
            <div
              id="values"
              className="tc-card-lg rounded-[24px] lg:rounded-[32px] p-6 sm:p-10 lg:p-[52px]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Art Left: 2x2 Bento Grid (3 White Cards + 1 Gradient Core Values Card) */}
                <div className="lg:col-span-7 order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
                  <div className="rounded-[18px] bg-white border border-[#dce8f5] p-5 shadow-2xs hover:border-[#93c5fd] transition-colors">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#eff8ff] text-[#0052cc] text-[11px] font-extrabold">
                        Zero-Trust
                      </span>
                      <Lock size={16} className="text-[#0284c7]" />
                    </div>
                    <h4 className="text-base font-extrabold text-[#0b1f3a]">
                      Xác thực Đa lớp IAM
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5b728a]">
                      Kiểm soát truy cập theo vai trò (RBAC) và mã hóa dữ liệu chuẩn quốc tế.
                    </p>
                  </div>

                  <div className="rounded-[18px] bg-white border border-[#dce8f5] p-5 shadow-2xs hover:border-[#93c5fd] transition-colors">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
                        SOC 24/7
                      </span>
                      <ShieldCheck size={16} className="text-emerald-600" />
                    </div>
                    <h4 className="text-base font-extrabold text-[#0b1f3a]">
                      Phòng thủ Chủ động AI
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5b728a]">
                      Tự động phát hiện và cô lập mối đe dọa an ninh mạng trong mili-giây.
                    </p>
                  </div>

                  <div className="rounded-[18px] bg-white border border-[#dce8f5] p-5 shadow-2xs hover:border-[#93c5fd] transition-colors">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[11px] font-extrabold">
                        ISO/IEC 27001
                      </span>
                      <Award size={16} className="text-violet-600" />
                    </div>
                    <h4 className="text-base font-extrabold text-[#0b1f3a]">
                      Tuân thủ &amp; Quyền riêng tư
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5b728a]">
                      Đáp ứng tiêu chuẩn khắt khe nhất về an toàn thông tin doanh nghiệp.
                    </p>
                  </div>

                  {/* 4th Bento Cell: Brand Gradient Core Values Card */}
                  <div className="rounded-[18px] tc-brand-gradient p-5 text-white shadow-[0_14px_30px_rgba(2,132,199,0.26)]">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cyan-100 mb-2">
                      <Users size={15} />
                      <span>5 Giá trị cốt lõi</span>
                    </div>
                    <ul className="space-y-1 text-[11.5px] font-bold leading-snug text-white/95">
                      <li>1. Khách hàng là trung tâm</li>
                      <li>2. Dám nghĩ lớn &amp; hành động nhanh</li>
                      <li>3. Chính trực &amp; minh bạch</li>
                      <li>4. Không ngừng học hỏi &amp; phát triển</li>
                      <li>5. Gắn kết &amp; tôn trọng</li>
                    </ul>
                  </div>
                </div>

                {/* Copy Right */}
                <div className="lg:col-span-5 order-1 lg:order-2 text-left space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#dff2fe] text-[#0052cc] text-[13.5px] font-extrabold">
                    <span>04</span>
                    <span>•</span>
                    <span>Cybersecurity &amp; Culture</span>
                  </div>
                  <h3 className="text-[26px] sm:text-[32px] lg:text-[35px] font-extrabold text-[#0b1f3a] leading-[1.2] tracking-[-0.02em]">
                    SecureCore &amp; Văn hóa kỹ thuật chuẩn mực
                  </h3>
                  <p className="text-[16px] sm:text-[17px] leading-[1.7] text-[#3b526b]">
                    Bên cạnh lá chắn an ninh mạng thế hệ mới bảo vệ dữ liệu 24/7, sức mạnh bền vững của TalentCore được kết tinh từ 5 giá trị cốt lõi định hình tư duy của từng thành viên.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/jobs"
                      className="inline-flex items-center gap-2 text-[15px] font-extrabold text-[#0052cc] hover:text-[#0284c7] transition-colors group"
                    >
                      <span>Gia nhập đội ngũ kỹ sư TalentCore</span>
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
