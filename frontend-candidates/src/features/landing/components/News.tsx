"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Sparkles } from "lucide-react";
import SubscribeForm from "./SubscribeForm";
import ScrollReveal from "./ScrollReveal";

export default function News() {
  const newsItems = [
    {
      title: "TalentCore lọt Top 50 Công ty Công nghệ tốt nhất Việt Nam 2026",
      date: "10.05.2026",
      tag: "Giải thưởng",
      tagColor: "bg-[#eff8ff] text-[#0052cc] border-[#c7e2fb]",
      image: "/images/landing/news-award-2026.jpg",
    },
    {
      title: "TalentCore Summit 2026: Bứt phá giới hạn AI & Cloud thế hệ mới",
      date: "02.05.2026",
      tag: "Sự kiện",
      tagColor: "bg-cyan-50 text-cyan-700 border-cyan-200",
      image: "/images/landing/news-summit-2026.jpg",
    },
    {
      title: "Hệ sinh thái DataCore & SecureCore đạt chứng nhận sản phẩm số xuất sắc",
      date: "25.04.2026",
      tag: "Công nghệ",
      tagColor: "bg-violet-50 text-violet-700 border-violet-200",
      image: "/images/landing/news-product-2026.jpg",
    },
  ];

  return (
    <section
      id="news"
      className="py-20 lg:py-24 bg-white border-b border-[#e6eff8] overflow-hidden"
    >
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        {/* Header Block */}
        <ScrollReveal
          direction="up"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12"
        >
          <div className="flex flex-col gap-2.5 text-left">
            <span className="text-[13.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284c7]">
              TIN TỨC &amp; SỰ KIỆN NỔI BẬT
            </span>
            <h2 className="text-[30px] sm:text-[40px] font-extrabold tracking-[-0.03em] text-[#0b1f3a] leading-[1.15]">
              Nhịp đập công nghệ tại{" "}
              <span className="text-[#0052cc]">TalentCore</span>
            </h2>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-[14.5px] font-extrabold text-[#0052cc] hover:text-[#0284c7] transition-colors group"
          >
            <span>Khám phá tin tuyển dụng mới</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </ScrollReveal>

        {/* 3 News Cards + 1 Light Pastel Newsletter Card */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {newsItems.map((item, idx) => (
              <article
                key={idx}
                className="flex flex-col overflow-hidden rounded-[24px] tc-card-interactive group"
              >
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-[#eff8ff]">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 text-left">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${item.tagColor}`}
                      >
                        {item.tag}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-[#5b728a] font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-[#0284c7]" />
                        <span>{item.date}</span>
                      </div>
                    </div>

                    <h3 className="text-[16px] font-extrabold text-[#0b1f3a] leading-snug line-clamp-3 group-hover:text-[#0052cc] transition-colors">
                      {item.title}
                    </h3>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#eef4fb]">
                    <Link
                      href="/jobs"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1e3a5f] hover:text-[#0052cc] transition-colors group/btn"
                    >
                      <span>Tìm hiểu thêm</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Light-First Newsletter Box (matching overall airy Pencil aesthetic) */}
          <div className="p-6 sm:p-7 rounded-[24px] bg-gradient-to-br from-[#eff8ff] via-[#f6fbff] to-[#e0f2fe] border border-[#c7e2fb] shadow-[0_18px_40px_rgba(2,132,199,0.09)] flex flex-col justify-between relative overflow-hidden">
            <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-cyan-300/30 blur-2xl" />

            <div className="relative z-10 flex flex-col text-left gap-3">
              <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-white border border-[#c7e2fb] text-[11px] font-extrabold uppercase tracking-wider text-[#0052cc]">
                <Sparkles size={12} className="text-[#06b6d4]" />
                <span>Bản tin TalentCore</span>
              </span>
              <h3 className="text-[19px] font-extrabold text-[#0b1f3a] tracking-tight leading-snug">
                Kết nối cùng hệ sinh thái TalentCore
              </h3>
              <p className="text-[13.5px] leading-relaxed text-[#3b526b]">
                Đăng ký email để nhận thông báo sớm nhất về các sự kiện công nghệ và đợt tuyển dụng kỹ sư hàng quý.
              </p>
            </div>

            <div className="relative z-10 mt-6 flex flex-col gap-5">
              <SubscribeForm />

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {["LinkedIn", "Facebook", "GitHub"].map((network) => (
                  <a
                    key={network}
                    href="/#footer"
                    className="px-2.5 py-1 rounded-full bg-white border border-[#cfe3f7] hover:border-[#0284c7] text-[11px] font-bold text-[#1e3a5f] hover:text-[#0052cc] transition-colors shadow-2xs"
                  >
                    {network}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
