import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  MapPin,
  Gift,
  Banknote,
  Briefcase,
  CheckCircle2,
  Building2,
  Sparkles,
  ArrowLeft,
  Clock,
  Users,
  AlertCircle,
} from "lucide-react";
import { CandidateJob, EmploymentType, JobPriority } from "@/src/features/jobs/types/job.types";
import { candidateJobApi } from "@/src/features/jobs/services/job-api";
import { JobDetailHeaderActions, JobSidebarApplyButton } from "@/src/features/jobs/components/JobDetailActions";
import { formatJobSalary } from "@/src/features/jobs/utils/salary.utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

/**
 * Generate Dynamic SEO Metadata for Candidate Job Detail Page (SSR)
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const job = await candidateJobApi.getJobById(id);

  if (!job) {
    return {
      title: "Không tìm thấy công việc | TalentCore Careers",
      description: "Vị trí tuyển dụng này có thể đã dừng nhận hồ sơ hoặc không tồn tại.",
    };
  }

  const deptName = typeof job.departmentId === "object" ? job.departmentId?.name : "Công nghệ";

  return {
    title: `${job.title} - ${deptName} | TalentCore Careers`,
    description: job.description ? job.description.slice(0, 160) : `Ứng tuyển vị trí ${job.title} tại TalentCore.`,
    openGraph: {
      title: `${job.title} | TalentCore Careers`,
      description: job.description ? job.description.slice(0, 160) : `Vị trí ${job.title} tại TalentCore.`,
    },
  };
}

const getEmploymentLabel = (type: EmploymentType) => {
  switch (type) {
    case EmploymentType.FULL_TIME: return "Toàn thời gian (Full-time)";
    case EmploymentType.PART_TIME: return "Bán thời gian (Part-time)";
    case EmploymentType.CONTRACT: return "Hợp đồng (Contract)";
    case EmploymentType.REMOTE: return "Làm từ xa (Remote)";
    case EmploymentType.HYBRID: return "Linh hoạt (Hybrid)";
    case EmploymentType.ONSITE: return "Tại văn phòng (Onsite)";
    default: return type;
  }
};

export default async function JobDetailPage({ params }: PageProps) {
  const { id } = await params;
  const job = await candidateJobApi.getJobById(id);

  if (!job) {
    return (
      <div className="min-h-[70vh] bg-slate-50 text-slate-900 py-24 px-4 text-center flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white border border-slate-200/90 rounded-3xl p-8 shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center mx-auto">
            <AlertCircle size={28} />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Không tìm thấy công việc</h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            Vị trí này có thể đã dừng nhận hồ sơ hoặc không tồn tại.
          </p>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl tc-brand-gradient text-white font-bold text-xs hover:opacity-95 transition-all shadow-md shadow-blue-600/20"
          >
            <ArrowLeft size={16} />
            <span>Quay lại danh sách việc làm</span>
          </Link>
        </div>
      </div>
    );
  }

  const deptName = typeof job.departmentId === "object" ? job.departmentId?.name : "Công nghệ";

  return (
    <div className="min-h-screen bg-[#f6faff] text-[#0b1f3a] flex flex-col justify-between relative">
      {/* Light Pastel Mesh & Grid Hero Header Section */}
      <section className="relative w-full overflow-hidden tc-hero-mesh tc-pat-grid border-b border-[#dce8f5] pt-8 pb-12">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-[#5b728a] font-semibold">
            <Link href="/" className="hover:text-[#0052cc] transition-colors">
              Trang chủ
            </Link>
            <ChevronRight size={12} className="text-slate-400" />
            <Link href="/jobs" className="hover:text-[#0052cc] transition-colors">
              Tuyển dụng
            </Link>
            <ChevronRight size={12} className="text-slate-400" />
            <span className="text-[#0b1f3a] font-bold truncate max-w-xs sm:max-w-sm">
              {job.title}
            </span>
          </nav>

          {/* Job Title & Main Info Hero Header Box */}
          <div className="bg-white border border-[#cfe5fa] rounded-[28px] p-6 sm:p-8 shadow-[0_20px_50px_rgba(2,132,199,0.09)] flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff8ff] border border-[#c7e2fb] px-3 py-1 text-xs font-bold text-[#0052cc]">
                  <Building2 size={13} />
                  {deptName}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f9fe] border border-[#dce8f5] px-3 py-1 text-xs font-semibold text-[#3b526b]">
                  <Clock size={13} />
                  {getEmploymentLabel(job.employmentType)}
                </span>

                {job.priority === JobPriority.HIGH && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-600">
                    ▲ Tuyển gấp
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0b1f3a] tracking-tight">
                {job.title}
              </h1>

              <div className="flex flex-wrap items-center gap-5 text-sm text-[#3b526b] pt-1">
                <div className="flex items-center gap-1.5 text-emerald-600 font-extrabold text-base">
                  <Banknote size={18} className="shrink-0" />
                  <span>{formatJobSalary(job.minimumSalary, job.maximumSalary)}</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <MapPin size={16} className="text-[#0284c7] shrink-0" />
                  <span>{job.location}</span>
                </div>
                {job.experienceLevel && (
                  <div className="flex items-center gap-1.5 font-medium">
                    <Briefcase size={16} className="text-[#0284c7] shrink-0" />
                    <span>{job.experienceLevel}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Header Client Actions (Share & Apply Modal Trigger) */}
            <JobDetailHeaderActions job={job} />
          </div>
        </div>
      </section>

      {/* Main Details Content Grid */}
      <section className="w-full bg-[#f6faff] text-[#0b1f3a] flex-1 pt-10 pb-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Main Content Column - Single Continuous Card Block */}
            <div className="lg:col-span-8">
              <div className="tc-card rounded-[28px] p-7 sm:p-10 space-y-10 text-[#0b1f3a]">
                
                {/* Required Skills Section */}
                {job.requiredSkills && job.requiredSkills.length > 0 && (
                  <div className="space-y-3 pb-8 border-b border-slate-100">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                      Kỹ năng chuyên môn yêu cầu
                    </h3>
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {job.requiredSkills.map((sk, idx) => {
                        const name = typeof sk === "object" ? sk.name : sk;
                        return (
                          <span
                            key={idx}
                            className="px-4 py-2 bg-blue-50 border border-blue-100/80 text-blue-700 font-semibold rounded-xl text-sm shadow-2xs"
                          >
                            {name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Job Description */}
                {job.description && (
                  <div className="space-y-4 pb-8 border-b border-slate-100">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                      <Sparkles className="w-6 h-6 text-blue-600 shrink-0" />
                      <span>Mô tả công việc</span>
                    </h2>
                    <div className="text-base sm:text-[17px] text-slate-800 leading-relaxed sm:leading-[1.85] whitespace-pre-wrap font-normal tracking-wide">
                      {job.description}
                    </div>
                  </div>
                )}

                {/* Requirements */}
                {job.requirements && (
                  <div className="space-y-4 pb-8 border-b border-slate-100">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                      <span>Yêu cầu ứng viên</span>
                    </h2>
                    <div className="text-base sm:text-[17px] text-slate-800 leading-relaxed sm:leading-[1.85] whitespace-pre-wrap font-normal tracking-wide">
                      {job.requirements}
                    </div>
                  </div>
                )}

                {/* Benefits */}
                {job.benefits && (
                  <div className="space-y-4">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                      <Gift className="w-6 h-6 text-amber-600 shrink-0" />
                      <span>Quyền lợi & Đãi ngộ</span>
                    </h2>
                    <div className="text-base sm:text-[17px] text-slate-800 leading-relaxed sm:leading-[1.85] whitespace-pre-wrap font-normal tracking-wide">
                      {job.benefits}
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Right Sidebar Column (4 cols) - Server-Side Rendered */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Sticky Summary Card */}
              <div className="tc-card rounded-[28px] p-7 sm:p-8 sticky top-24 space-y-7">
                <h3 className="text-xl font-extrabold text-slate-900 border-b border-slate-100 pb-4 tracking-tight">
                  Tổng quan vị trí
                </h3>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 shrink-0 shadow-2xs">
                      <Banknote size={22} />
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block mb-1 text-sm">Mức lương</span>
                      <span className="font-bold text-slate-900 text-base sm:text-[17px] leading-snug">
                        {formatJobSalary(job.minimumSalary, job.maximumSalary)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 shrink-0 shadow-2xs">
                      <MapPin size={22} />
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block mb-1 text-sm">Địa điểm làm việc</span>
                      <span className="font-bold text-slate-900 text-base sm:text-[17px] leading-snug">
                        {job.location}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 shrink-0 shadow-2xs">
                      <Briefcase size={22} />
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block mb-1 text-sm">Hình thức làm việc</span>
                      <span className="font-bold text-slate-900 text-base sm:text-[17px] leading-snug">
                        {getEmploymentLabel(job.employmentType)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-amber-50 text-amber-600 shrink-0 shadow-2xs">
                      <Users size={22} />
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block mb-1 text-sm">Số lượng cần tuyển</span>
                      <span className="font-bold text-slate-900 text-base sm:text-[17px] leading-snug">
                        {job.headcount} vị trí
                      </span>
                    </div>
                  </div>

                  {job.experienceLevel && (
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-2xl bg-purple-50 text-purple-600 shrink-0 shadow-2xs">
                        <Sparkles size={22} />
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block mb-1 text-sm">Cấp bậc / Kinh nghiệm</span>
                        <span className="font-bold text-slate-900 text-base sm:text-[17px] leading-snug">
                          {job.experienceLevel}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sidebar Apply CTA Button (Client Component) */}
                <div className="pt-3 border-t border-slate-100">
                  <JobSidebarApplyButton job={job} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
