"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, ChevronRight, Sparkles, Lock, Cpu, Cloud } from "lucide-react";

interface StatItem {
  tag: string;
  target: number;
  suffix: string;
  unit?: string;
  label: string;
  progress: number;
}

const STATS: StatItem[] = [
  {
    tag: "ĐỘI NGŨ NHÂN TÀI",
    target: 1500,
    suffix: "+",
    label: "Kỹ sư & chuyên gia công nghệ",
    progress: 94,
  },
  {
    tag: "HÀNH TRÌNH PHÁT TRIỂN",
    target: 10,
    suffix: "+",
    unit: "năm",
    label: "Kiến tạo giải pháp công nghệ lõi",
    progress: 88,
  },
  {
    tag: "QUY MÔ VẬN HÀNH",
    target: 20,
    suffix: "+",
    unit: "quốc gia",
    label: "Hiện diện sản phẩm & đối tác số",
    progress: 82,
  },
  {
    tag: "THÀNH TỰU & UY TÍN",
    target: 50,
    suffix: "+",
    label: "Giải thưởng & chứng nhận quốc tế",
    progress: 96,
  },
];

function AnimatedStatCard({ item, startCount }: { item: StatItem; startCount: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!startCount) return;
    let rafId: number;
    const duration = 1300;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * item.target));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [startCount, item.target]);

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-white border border-[#cfe5fa] p-6 shadow-[0_16px_40px_rgba(2,132,199,0.09)] hover:-translate-y-1.5 hover:shadow-[0_24px_50px_rgba(2,132,199,0.18)] hover:border-[#93c5fd] transition-all duration-300 group">
      {/* Subtle decorative glow circle top-right */}
      <div className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br from-[#bae6fd]/50 to-[#c4b5fd]/30 blur-xl group-hover:scale-125 transition-transform duration-500" />

      <span className="inline-block text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284c7] bg-[#eff8ff] border border-[#d5e8fa] px-2.5 py-1 rounded-full">
        {item.tag}
      </span>

      <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
        <span className="text-[36px] sm:text-[48px] font-extrabold leading-none tracking-[-0.04em] text-[#0b1f3a]">
          {count.toLocaleString("vi-VN")}
          {item.suffix}
        </span>
        {item.unit && (
          <span className="text-[20px] sm:text-[26px] font-extrabold text-[#0052cc] tracking-tight">
            {item.unit}
          </span>
        )}
      </div>

      <p className="mt-2.5 text-[14px] font-medium text-[#3b526b] leading-snug">
        {item.label}
      </p>

      {/* Progress bar at bottom of card */}
      <div className="mt-4 h-[6px] w-full rounded-full bg-[#eaf2fa] overflow-hidden">
        <div
          className="h-full rounded-full tc-brand-gradient transition-all duration-1000 ease-out"
          style={{ width: startCount ? `${item.progress}%` : "0%" }}
        />
      </div>
    </div>
  );
}

export default function Hero() {
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsInView, setStatsInView] = useState(false);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const featureChips = [
    "Hệ sinh thái AI & Cloud",
    "Chuẩn bảo mật quốc tế",
    "Môi trường sáng tạo mở",
  ];

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden tc-hero-mesh tc-pat-dots pt-10 pb-16 sm:pt-14 lg:pt-16 lg:pb-24 border-b border-[#e6eff8]"
    >
      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6">
        {/* Upper 2-Column Hero Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Copy + Chips + CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            {/* Pill Eyebrow */}
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white border border-[#c7e2fb] px-4 py-1.5 text-[13px] font-semibold text-[#0052cc] shadow-[0_4px_14px_rgba(2,132,199,0.08)]">
              <span className="h-2 w-2 rounded-full bg-[#06b6d4] animate-pulse" />
              <span>Tập đoàn Công nghệ &amp; Hệ sinh thái Giải pháp Số</span>
            </div>

            {/* H1 with marker highlight */}
            <h1 className="mt-5 text-[38px] sm:text-[52px] xl:text-[62px] font-extrabold text-[#0b1f3a] leading-[1.1] tracking-[-0.035em]">
              Công nghệ cốt lõi,{" "}
              <span className="tc-hl">kiến tạo tương lai</span> số bền vững.
            </h1>

            {/* Lede */}
            <p className="mt-5 text-[16.5px] sm:text-[18px] leading-[1.65] text-[#3b526b] max-w-[540px]">
              TalentCore tiên phong xây dựng hệ sinh thái AI, Điện toán đám mây, Quản trị nhân sự và An ninh mạng quy mô lớn — nơi quy tụ hơn 1.500 nhân tài công nghệ Việt vươn tầm quốc tế.
            </p>

            {/* 3 Feature Chips */}
            <ul className="mt-6 flex flex-wrap items-center gap-2.5">
              {featureChips.map((chip) => (
                <li
                  key={chip}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-white border border-[#dce8f5] text-[13.5px] font-semibold text-[#1e3a5f] shadow-2xs"
                >
                  <Check size={15} className="text-[#06b6d4] stroke-[2.6]" />
                  <span>{chip}</span>
                </li>
              ))}
            </ul>

            {/* Primary CTA + Secondary Text Link */}
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-7 rounded-[16px] tc-btn-primary text-[15.5px] font-extrabold"
              >
                <span>Gia nhập TalentCore ngay!</span>
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/#products"
                className="inline-flex items-center gap-1 text-[15px] font-bold text-[#0b1f3a] hover:text-[#0052cc] transition-colors group"
              >
                <span>Khám phá hệ sinh thái</span>
                <ChevronRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1 text-[#0284c7]"
                />
              </Link>
            </div>
          </div>

          {/* Right Column: Multi-Device Ecosystem Showcase (Pencil-style) */}
          <div className="lg:col-span-6 relative flex items-center justify-center pt-6 pb-8 sm:py-8">
            {/* Soft blurred aura behind devices */}
            <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#bae6fd]/60 via-[#e0f2fe]/50 to-[#ddd6fe]/50 blur-2xl" />

            {/* Dashed Orbit Ring */}
            <div className="pointer-events-none absolute w-[92%] max-w-[490px] aspect-square rounded-full border-2 border-dashed border-[#06b6d4]/35" />

            <div className="relative w-full max-w-[560px]">
              {/* Top Floating Status Pill */}
              <div className="mx-auto mb-3 w-fit px-4 py-1.5 rounded-full tc-brand-gradient text-white text-xs font-bold shadow-[0_10px_24px_rgba(2,132,199,0.3)] flex items-center gap-2 animate-tc-float">
                <Sparkles size={13} />
                <span>TalentCore AI đang đồng bộ hệ sinh thái . . .</span>
              </div>

              {/* Laptop Frame */}
              <div className="relative mx-auto w-[92%] rounded-t-[18px] rounded-b-[8px] bg-gradient-to-b from-[#1e293b] to-[#0f172a] p-2 sm:p-2.5 shadow-[0_28px_65px_-12px_rgba(11,31,58,0.28)] border border-slate-700/70">
                {/* macOS Browser Top Bar */}
                <div className="flex items-center justify-between px-3 py-1.5 bg-[#f8fafc] rounded-t-[11px] border-b border-[#e2e8f0]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex items-center gap-1.5 px-4 py-0.5 rounded-full bg-white border border-slate-200 text-[10.5px] font-semibold text-slate-500">
                    <Lock size={10} className="text-[#0284c7]" />
                    <span>platform.talentcore.vn</span>
                  </div>
                  <div className="w-8" />
                </div>

                {/* Screen Content with Shine Sweep */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-b-[10px] bg-white tc-screen-shine">
                  <Image
                    src="/images/landing/hero-dashboard-ui.jpg"
                    alt="Giao diện hệ sinh thái quản trị và AI TalentCore"
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 520px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
              {/* Laptop Base Hinge */}
              <div className="mx-auto h-2.5 w-[98%] rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-400 shadow-md" />

              {/* Overlapping Smartphone Frame (Bottom-Left) */}
              <div className="hidden sm:flex flex-col absolute -bottom-5 -left-2 w-[132px] rounded-[20px] bg-[#0f172a] p-1.5 shadow-[0_20px_40px_rgba(11,31,58,0.24)] border border-slate-700 animate-tc-float-slow">
                <div className="mx-auto mb-1 h-1 w-8 rounded-full bg-slate-700" />
                <div className="rounded-[15px] bg-white p-2.5 space-y-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-extrabold text-[#0052cc] bg-[#eff8ff] px-1.5 py-0.5 rounded">
                      TC Mobile
                    </span>
                    <Cpu size={11} className="text-[#06b6d4]" />
                  </div>
                  <div className="text-[11px] font-extrabold text-[#0b1f3a] leading-tight">
                    AI Matching
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[96%] tc-brand-gradient rounded-full" />
                  </div>
                  <div className="flex items-center justify-between text-[9.5px] font-bold text-emerald-600">
                    <span>Độ phù hợp</span>
                    <span>98%</span>
                  </div>
                </div>
              </div>

              {/* Overlapping Tablet Mini Card + 3D Mascot Companion (Bottom-Right) */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-6 right-0 rounded-[20px] bg-white/95 backdrop-blur-md border border-[#c7e2fb] p-2.5 pr-4 shadow-[0_20px_44px_rgba(2,132,199,0.2)] animate-tc-float-delayed">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white shrink-0">
                  <Image
                    src="/images/landing/talentcore-ai-mascot.jpg"
                    alt="Trợ lý AI TalentCore"
                    fill
                    sizes="48px"
                    className="object-contain mix-blend-multiply"
                  />
                </div>
                <div className="text-left">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#0284c7]">
                    CoreAI Assistant
                  </span>
                  <span className="block text-xs font-extrabold text-[#0b1f3a]">
                    Cloud Uptime 99.99%
                  </span>
                </div>
              </div>

              {/* Left Floating Chip */}
              <div className="absolute top-14 -left-1 sm:-left-4 px-3.5 py-2 rounded-2xl bg-white border border-[#dce8f5] shadow-[0_12px_28px_rgba(11,31,58,0.1)] flex items-center gap-2 text-xs font-extrabold text-[#0b1f3a] animate-tc-float-delayed">
                <span className="w-2 h-2 rounded-full bg-[#06b6d4]" />
                <span>Top 50 Tech VN</span>
              </div>

              {/* Right Floating Chip */}
              <div className="absolute top-20 -right-1 sm:-right-4 px-3.5 py-2 rounded-2xl tc-brand-gradient text-white shadow-[0_12px_26px_rgba(2,132,199,0.28)] flex items-center gap-1.5 text-xs font-extrabold animate-tc-float">
                <Cloud size={13} />
                <span>AI &amp; Cloud Scale</span>
              </div>
            </div>
          </div>
        </div>

        {/* Lower 4-Column Animated Stats Strip */}
        <div
          ref={statsRef}
          className="mt-14 lg:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5"
        >
          {STATS.map((stat) => (
            <AnimatedStatCard key={stat.tag} item={stat} startCount={statsInView} />
          ))}
        </div>
      </div>
    </section>
  );
}
