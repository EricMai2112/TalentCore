"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import ScrollReveal from "./ScrollReveal";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: "TalentCore hoạt động trong những lĩnh vực công nghệ trọng tâm nào?",
    answer:
      "TalentCore phát triển 4 trụ cột sản phẩm công nghệ lõi gồm: Quản trị nhân sự & Tuyển dụng thông minh (TalentHRM AI), Hạ tầng Điện toán đám mây doanh nghiệp (TC Cloud), Phân tích dữ liệu lớn & Trí tuệ nhân tạo (DataCore AI), và Giải pháp An ninh mạng chủ động 24/7 (SecureCore).",
  },
  {
    question: "Quy trình ứng tuyển và phỏng vấn tại TalentCore diễn ra như thế nào?",
    answer:
      "Quy trình gồm 4 bước tinh gọn và minh bạch: (1) Nộp CV trực tiếp trên cổng tuyển dụng để hệ thống AI bóc tách & đối sánh nhanh, (2) Phỏng vấn chuyên môn kỹ thuật cùng Tech Lead, (3) Trao đổi văn hóa & định hướng nghề nghiệp, (4) Nhận Offer Letter điện tử và xác nhận trực tuyến ngay trên hệ thống.",
  },
  {
    question: "Ứng viên có thể theo dõi trạng thái hồ sơ và lịch phỏng vấn theo thời gian thực không?",
    answer:
      "Có. Ngay khi tạo tài khoản trên cổng ứng viên TalentCore, mọi thay đổi về vòng xét duyệt hồ sơ, lịch phỏng vấn (Online hoặc Trực tiếp) và thư mời nhận việc (Offer) đều được thông báo tức thì qua hệ thống Realtime Notification và Email.",
  },
  {
    question: "TalentCore có chương trình dành cho Sinh viên mới ra trường và Thực tập sinh không?",
    answer:
      "Hàng năm TalentCore đều mở các đợt TalentCore Fresher & Internship Program cho sinh viên năm cuối ngành CNTT, Khoa học dữ liệu, An toàn thông tin và Thiết kế sản phẩm. Thực tập sinh được hưởng trợ cấp cạnh tranh, có mentor 1-1 và cơ hội lên chính thức ngay sau 3 tháng.",
  },
  {
    question: "Chính sách làm việc và phúc lợi dành cho nhân sự tại TalentCore có gì nổi bật?",
    answer:
      "Nhân sự tại TalentCore được hưởng gói thu nhập cạnh tranh, xét duyệt tăng lương định kỳ, bảo hiểm sức khỏe cao cấp, ngân sách đào tạo & thi chứng chỉ quốc tế (AWS, Kubernetes, AI, Security) 100%, cùng mô hình làm việc linh hoạt cân bằng hiệu suất và cuộc sống.",
  },
  {
    question: "Tôi có thể tạo nhiều phiên bản hồ sơ (CV) cho các vị trí khác nhau trên hệ thống không?",
    answer:
      "Hoàn toàn được. Hệ thống TalentCore hỗ trợ bạn tải lên tệp CV (PDF/DOCX) để AI tự động trích xuất thông tin hoặc quản lý nhiều hồ sơ chuyên môn trực tuyến nhằm chọn đúng hồ sơ phù hợp nhất cho từng vị trí ứng tuyển.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative w-full py-20 lg:py-24 tc-pat-grid border-b border-[#e6eff8] overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #eff8ff 0%, #f5faff 100%)",
      }}
    >
      <div className="relative z-10 mx-auto max-w-[860px] px-4 sm:px-6">
        <ScrollReveal direction="up" className="text-center mb-12">
          <span className="inline-block text-[13.5px] font-extrabold uppercase tracking-[0.08em] text-[#0284c7]">
            CÂU HỎI THƯỜNG GẶP
          </span>
          <h2 className="mt-3 text-[28px] sm:text-[38px] lg:text-[42px] font-extrabold text-[#0b1f3a] leading-[1.2] tracking-[-0.03em]">
            Giải đáp nhanh về{" "}
            <span className="text-[#0052cc]">TalentCore &amp; Tuyển dụng</span>
          </h2>
          <p className="mt-3 text-[16px] sm:text-[17.5px] text-[#3b526b]">
            Những thông tin hữu ích giúp bạn hiểu rõ hơn về hệ sinh thái công nghệ và hành trình ứng tuyển tại TalentCore.
          </p>
        </ScrollReveal>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-[16px] bg-white border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? "border-[#93c5fd] shadow-[0_14px_34px_rgba(2,132,199,0.1)]"
                    : "border-[#dce8f5] hover:border-[#b8d4f0]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[64px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-[16px] sm:text-[17px] font-bold text-[#0b1f3a] leading-snug">
                    {faq.question}
                  </span>
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isOpen
                        ? "bg-[#06b6d4] text-white rotate-45 shadow-sm"
                        : "bg-[#eef4fb] text-[#1e3a5f]"
                    }`}
                  >
                    <Plus size={18} className="stroke-[2.5]" />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 pt-0 text-[15.5px] leading-[1.7] text-[#3b526b] border-t border-[#f1f6fc]">
                    <p className="pt-3.5">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
