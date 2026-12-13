import CandidateNotificationsView from '@/src/features/notifications/components/CandidateNotificationsView';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thông báo của tôi | TalentCore Careers',
  description: 'Xem tất cả thông báo lịch phỏng vấn và cập nhật tiến trình hồ sơ ứng tuyển của bạn',
};

export default function UserNotificationsPage() {
  return (
    <div className="min-h-screen bg-[#f6faff] text-[#0b1f3a] pb-16">
      <CandidateNotificationsView />
    </div>
  );
}
