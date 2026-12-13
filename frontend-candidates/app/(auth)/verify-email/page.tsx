import { Suspense } from "react";
import CandidateVerifyEmailPage from "@/src/features/auth/components/CandidateVerifyEmailPage";

export const metadata = {
  title: "Xác thực Email | TalentCore",
  description: "Xác thực địa chỉ email tài khoản ứng viên TalentCore",
};

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-lg mx-auto py-16 text-center text-sm text-slate-500">
          Đang tải trang xác thực...
        </div>
      }
    >
      <CandidateVerifyEmailPage />
    </Suspense>
  );
}
