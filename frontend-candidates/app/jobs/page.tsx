import { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { candidateJobApi } from "@/src/features/jobs/services/job-api";
import CandidateJobsClient from "@/src/features/jobs/components/CandidateJobsClient";

export const metadata: Metadata = {
  title: "Cơ hội Nghề nghiệp & Tuyển dụng | TalentCore",
  description:
    "Khám phá các vị trí tuyển dụng mở mới nhất tại TalentCore. Ứng tuyển ngay để cùng phát triển sự nghiệp cùng công nghệ hàng đầu.",
};

export default async function CandidateJobsPage() {
  const initialJobs = await candidateJobApi.getPublicJobs();

  return (
    <div className="min-h-screen bg-[#f6faff] text-[#0b1f3a] flex flex-col justify-between relative">
      {/* Light Mesh & Dots Hero Header Section */}
      <section className="relative w-full overflow-hidden tc-hero-mesh tc-pat-dots border-b border-[#dce8f5] py-14 lg:py-18">
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#c7e2fb] px-4 py-1.5 text-xs font-extrabold text-[#0052cc] shadow-[0_4px_14px_rgba(2,132,199,0.08)]">
            <Sparkles size={14} className="text-[#06b6d4]" />
            <span>CƠ HỘI NGHỀ NGHIỆP TẠI TALENTCORE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-[#0b1f3a] tracking-[-0.03em] leading-[1.14]">
            Kiến tạo sự nghiệp{" "}
            <span className="block sm:inline mt-1 sm:mt-0">
              <span className="tc-hl">đột phá cùng công nghệ</span>
            </span>
          </h1>

          <p className="text-sm sm:text-base lg:text-[17.5px] text-[#3b526b] max-w-2xl mx-auto leading-relaxed pt-1">
            Khám phá danh sách các cơ hội nghề nghiệp mở mới nhất tại TalentCore. Hệ thống cập nhật theo thời gian thực ngay khi vị trí tuyển dụng được phê duyệt.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="w-full flex-1 pt-10 pb-20 relative z-10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <CandidateJobsClient initialJobs={initialJobs} />
        </div>
      </section>
    </div>
  );
}
