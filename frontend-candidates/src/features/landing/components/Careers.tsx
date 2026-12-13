"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import ScrollReveal from "./ScrollReveal";

interface TeamStory {
  highlight: string;
  badge: string;
  quote: string;
  name: string;
  role: string;
  avatar: string;
}

const STORIES: TeamStory[] = [
  {
    highlight: "Fresher → Tech Lead",
    badge: "4 năm gắn bó",
    quote:
      "Tại TalentCore, mình được trao quyền thiết kế kiến trúc Microservices phục vụ hàng triệu request mỗi ngày và luôn có mentor đồng hành sát sao.",
    name: "Nguyễn Minh Hoàng",
    role: "Principal Backend Lead · TC Cloud",
    avatar: "/images/landing/avatar-tech-lead.jpg",
  },
  {
    highlight: "100% Chủ động sáng tạo",
    badge: "Design System 2.0",
    quote:
      "Văn hóa cởi mở, tôn trọng trải nghiệm người dùng giúp đội ngũ Product & Design tự tin thử nghiệm những ý tưởng giao diện đột phá nhất.",
    name: "Trần Khánh Linh",
    role: "Senior Product Designer · TalentHRM",
    avatar: "/images/landing/avatar-product-designer.jpg",
  },
  {
    highlight: "3+ Công bố & Giải pháp AI",
    badge: "R&D Core Lab",
    quote:
      "Hạ tầng GPU mạnh mẽ cùng bài toán dữ liệu thực tế quy mô lớn tại DataCore AI là môi trường mơ ước cho bất kỳ kỹ sư Trí tuệ nhân tạo nào.",
    name: "Lê Quốc Bảo",
    role: "AI Research Engineer · DataCore AI",
    avatar: "/images/landing/avatar-ai-researcher.jpg",
  },
  {
    highlight: "Lộ trình Rõ ràng",
    badge: "Thực tập → Chính thức",
    quote:
      "Chỉ sau 3 tháng TalentCore Internship, mình đã được tham gia dự án thật cùng các anh chị Senior và chính thức trở thành kỹ sư toàn thời gian.",
    name: "Phạm Hải Đăng",
    role: "Cloud DevOps Engineer · TC Cloud",
    avatar: "/images/landing/avatar-tech-lead.jpg",
  },
  {
    highlight: "Hybrid Linh hoạt",
    badge: "Cân bằng cuộc sống",
    quote:
      "Chế độ đãi ngộ cạnh tranh, ngân sách học tập chứng chỉ quốc tế hàng năm và sự gắn kết ấm áp khiến mỗi ngày đi làm đều tràn đầy năng lượng.",
    name: "Đỗ Thảo Nguyên",
    role: "Product Manager · Hệ sinh thái Số",
    avatar: "/images/landing/avatar-product-designer.jpg",
  },
  {
    highlight: "Chuẩn Quốc tế 24/7",
    badge: "Zero-Trust SOC",
    quote:
      "Được trực tiếp xây dựng lá chắn bảo mật cho hàng trăm doanh nghiệp lớn mang lại niềm tự hào và tốc độ trưởng thành chuyên môn vượt bậc.",
    name: "Vũ Tuấn Kiệt",
    role: "Security Architect · SecureCore",
    avatar: "/images/landing/avatar-ai-researcher.jpg",
  },
];

export default function Careers() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const handleScroll = () => {
      const card = el.firstElementChild as HTMLElement | null;
      if (!card) return;
      const step = card.offsetWidth + 20;
      if (step > 0) {
        const idx = Math.min(
          STORIES.length - 1,
          Math.max(0, Math.round(el.scrollLeft / step))
        );
        setActiveIndex(idx);
      }
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.min(STORIES.length - 1, Math.max(0, index));
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 20 : 380;
    el.scrollTo({ left: clamped * step, behavior: "smooth" });
    setActiveIndex(clamped);
  };

  return (
    <section
      id="careers"
      className="relative w-full py-20 lg:py-24 bg-white tc-pat-dots border-b border-[#e6eff8] overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-[1180px] px-4 sm:px-6">
        {/* Centered Header */}
        <ScrollReveal direction="up" className="mx-auto max-w-[780px] text-center mb-12">
          <span className="inline-block text-[13.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284c7]">
            VĂN HÓA &amp; CON NGƯỜI TALENTCORE
          </span>
          <h2 className="mt-3 text-[30px] sm:text-[40px] lg:text-[44px] font-extrabold text-[#0b1f3a] leading-[1.15] tracking-[-0.03em]">
            Đội ngũ kỹ sư nói gì về{" "}
            <span className="text-[#0052cc]">hành trình tại TalentCore?</span>
          </h2>
          <p className="mt-3.5 text-[16.5px] sm:text-[18px] leading-[1.65] text-[#3b526b]">
            Nơi mỗi cá nhân được trao quyền sáng tạo, tôn trọng sự khác biệt và cùng nhau kiến tạo những sản phẩm công nghệ mang dấu ấn Việt Nam.
          </p>
        </ScrollReveal>

        {/* Horizontal Scroll-Snap Carousel Track (3 cards on Desktop, 86% peek on Mobile) */}
        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {STORIES.map((story, idx) => (
            <article
              key={idx}
              className="snap-start shrink-0 w-[86%] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] rounded-[24px] bg-white border border-[#dce8f5] p-6 sm:p-7 shadow-[0_18px_40px_rgba(11,31,58,0.07)] flex flex-col justify-between relative text-left hover:border-[#93c5fd] transition-colors"
            >
              {/* Soft decorative quote SVG top-right */}
              <svg
                className="w-10 h-10 text-[#dff2fe] absolute top-6 right-6 pointer-events-none"
                viewBox="0 0 32 32"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M10 8c-3.3 0-6 2.7-6 6v10h10V14H8c0-1.1.9-2 2-2V8zm14 0c-3.3 0-6 2.7-6 6v10h10V14h-6c0-1.1.9-2 2-2V8z" />
              </svg>

              <div>
                {/* Highlight metric + Pill badge */}
                <div className="flex flex-wrap items-center gap-2.5 pr-10">
                  <span className="text-[20px] sm:text-[22px] font-extrabold text-[#0052cc] tracking-tight">
                    {story.highlight}
                  </span>
                </div>
                <span className="mt-1.5 inline-block px-2.5 py-0.5 rounded-full bg-[#f2f7fc] border border-[#dce8f5] text-[11.5px] font-bold text-[#1e3a5f]">
                  {story.badge}
                </span>

                {/* Quote */}
                <p className="mt-4 text-[14.5px] sm:text-[15px] leading-[1.68] text-[#3b526b]">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>

              {/* Author Footer with 72x72 rounded-16px portrait */}
              <div className="mt-6 pt-4 border-t border-[#ecf2f9] flex items-center gap-3.5">
                <div className="relative w-[64px] h-[64px] sm:w-[70px] sm:h-[70px] rounded-[16px] overflow-hidden border-[3px] border-[#dff2fe] shadow-[0_4px_12px_rgba(11,31,58,0.1)] shrink-0 bg-[#eff8ff]">
                  <Image
                    src={story.avatar}
                    alt={story.name}
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-extrabold text-[#0b1f3a] truncate">
                    {story.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#5b728a] mt-0.5 leading-snug">
                    {story.role}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Carousel Navigation Controls (Expanding Pill Dots + 48x48 Prev/Next Buttons) */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Điều hướng câu chuyện nhân sự">
            {STORIES.map((_, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToIndex(idx)}
                  aria-label={`Xem chia sẻ ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-7 bg-[#0284c7]"
                      : "w-2.5 bg-[#cfe0f2] hover:bg-[#93c5fd]"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/jobs"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0052cc] hover:text-[#0284c7] mr-2 transition-colors"
            >
              <span>Xem cơ hội nghề nghiệp</span>
              <ArrowRight size={15} />
            </Link>

            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              aria-label="Thẻ trước"
              className="w-12 h-12 rounded-full bg-white border border-[#c7dcf0] text-[#1e3a5f] hover:border-[#0284c7] hover:text-[#0052cc] flex items-center justify-center transition-all cursor-pointer shadow-2xs"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              aria-label="Thẻ tiếp theo"
              className="w-12 h-12 rounded-full tc-btn-primary text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
