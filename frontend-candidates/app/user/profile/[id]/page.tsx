import CandidateProfileView from '@/src/features/user/components/CandidateProfileView'
import { Metadata } from 'next'

interface PageProps {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: 'Chỉnh sửa Hồ sơ | TalentCore Careers',
  description: 'Cập nhật thông tin chi tiết hồ sơ ứng viên tại TalentCore'
}

export default async function EditProfileByIdPage({ params }: PageProps) {
  const { id } = await params

  return (
    <div className="min-h-screen bg-[#f6faff] text-[#0b1f3a] pt-4 pb-12 px-3 sm:px-5 lg:px-8">
      <CandidateProfileView profileId={id} />
    </div>
  )
}
