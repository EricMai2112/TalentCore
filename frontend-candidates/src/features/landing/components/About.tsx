"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import ScrollReveal from "./ScrollReveal";

export default function About() {
  const highlights = [
    {
      title: "Làm chủ công nghệ lõi AI, Cloud & Big Data",
      desc: "Đầu tư chuyên sâu vào nghiên cứu & phát triển (R&D) để tạo ra các nền tảng số có khả năng mở rộng cho hàng triệu người dùng.",
    },
    {
      title: "Giải quyết bài toán chuyển đổi số quy mô lớn",
      desc: "Đồng hành cùng hàng trăm doanh nghiệp trong và ngoài nước tối ưu vận hành, bảo mật dữ liệu và nâng cao năng suất.",
    },
    {
      title: "Lấy con người làm trọng tâm phát triển",
      desc: "Kiến tạo môi trường làm việc minh bạch, trao quyền sáng tạo và lộ trình thăng tiến rõ ràng cho từng kỹ sư.",
    },
  ];

  return (
    <section
      id="about"
      className="relative w-full py-20 lg:py-24 bg-white tc-pat-dots border-b border-[#e6eff8] overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Rotating Conic-Gradient Orb + 3D AI Mascot (Pencil Orb Blueprint) */}
          <ScrollReveal
            direction="left"
            className="lg:col-span-5 flex items-center justify-center"
          >
            <div className="relative w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] lg:w-[420px] lg:h-[420px] flex items-center justify-center">
              {/* Soft outer ambient glow */}
              <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#bae6fd]/65 via-[#7dd3fc]/40 to-[#c4b5fd]/45 blur-2xl" />

              {/* Spinning Conic-Gradient Ring */}
              <div className="absolute inset-3 rounded-full p-[3px] tc-conic-orb animate-tc-spin opacity-85">
                <div className="w-full h-full rounded-full bg-white" />
              </div>

              {/* Inner Soft Radial Disc */}
              <div className="relative w-[84%] h-[84%] rounded-full bg-[radial-gradient(circle_at_50%_48%,#ffffff_48%,#f2f9ff_78%,#dbeafe_100%)] border border-[#cfe5fa] shadow-[0_24px_60px_rgba(2,132,199,0.14)] flex items-center justify-center overflow-hidden">
                <div className="relative w-[76%] h-[76%] rounded-full overflow-hidden animate-tc-float [mask-image:radial-gradient(circle,#000_62%,transparent_95%)]">
                  <Image
                    src="/images/landing/talentcore-ai-mascot.jpg"
                    alt="Lõi AI TalentCore"
                    fill
                    sizes="(max-width: 640px) 240px, 320px"
                    className="object-contain mix-blend-multiply scale-105"
                  />
                </div>
              </div>

              {/* Floating Speech Bubble Badge (Top-Left) */}
              <div className="absolute top-6 left-0 sm:-left-2 px-4 py-2 rounded-t-[18px] rounded-bl-[18px] rounded-br-[4px] tc-brand-gradient text-white text-xs sm:text-[13px] font-extrabold shadow-[0_12px_26px_rgba(2,132,199,0.3)] flex items-center gap-1.5 animate-tc-float">
                <Sparkles size={14} />
                <span>Tiên phong R&amp;D!</span>
              </div>

              {/* Floating White Pill Badge (Bottom-Right) */}
              <div className="absolute bottom-6 right-0 sm:-right-2 px-4 py-2.5 rounded-[14px] bg-white border border-[#cfe5fa] text-[#0b1f3a] text-xs sm:text-[13px] font-extrabold shadow-[0_12px_28px_rgba(11,31,58,0.12)] flex items-center gap-2 animate-tc-float-delayed">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Hệ sinh thái Số 24/7</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Corporate Identity & 3 Checklists */}
          <ScrollReveal
            direction="right"
            className="lg:col-span-7 flex flex-col items-start text-left"
          >
            <span className="text-[13.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284c7]">
              VỀ TALENTCORE CORPORATION
            </span>

            <h2 className="mt-3 text-[30px] sm:text-[40px] lg:text-[44px] font-extrabold text-[#0b1f3a] leading-[1.14] tracking-[-0.03em]">
              Tập đoàn công nghệ Việt mang{" "}
              <span className="text-[#0052cc]">khát vọng toàn cầu</span>
            </h2>

            <p className="mt-4 text-[16.5px] sm:text-[17.5px] leading-[1.68] text-[#3b526b]">
              Được hình thành từ niềm đam mê giải quyết những bài toán khó bằng công nghệ lõi, TalentCore xây dựng hệ sinh thái sản phẩm bền vững phục vụ doanh nghiệp và tạo dựng bệ phóng sự nghiệp cho thế hệ kỹ sư trẻ Việt Nam.
            </p>

            {/* 3 Check-list rows with 32x32 soft sky icon boxes */}
            <div className="mt-7 space-y-4 w-full">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#f8fbff] border border-[#e3eef9] hover:border-[#bae6fd] hover:bg-white transition-colors"
                >
                  <div className="w-8 h-8 rounded-[10px] bg-[#dff2fe] text-[#0052cc] flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={17} className="stroke-[2.75]" />
                  </div>
                  <div>
                    <h3 className="text-[15.5px] font-extrabold text-[#0b1f3a]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-[#3b526b]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <Link
                href="/#careers"
                className="inline-flex items-center gap-2 text-[15px] font-extrabold text-[#0052cc] hover:text-[#0284c7] transition-colors group"
              >
                <span>Tìm hiểu văn hóa &amp; con người TalentCore</span>
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
