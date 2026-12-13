import ProfilesManager from "@/src/features/user/components/ProfilesManager";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân | TalentCore Careers",
  description: "Quản lý và cập nhật thông tin hồ sơ ứng viên trực tuyến tại TalentCore",
};

export default function CandidateProfilePage() {
  return (
    <div className="min-h-screen bg-[#f6faff] text-[#0b1f3a] pb-16">
      <ProfilesManager />
    </div>
  );
}
