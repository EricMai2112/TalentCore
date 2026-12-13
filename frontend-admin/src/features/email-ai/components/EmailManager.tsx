'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, Search } from 'lucide-react'
import { EMAIL_TEMPLATE_TYPE_META, EmailTemplate } from '../types/email-ai.types'
import { emailAiApi } from '../services/email-ai.api'
import EmailCard from './EmailCard'
import EmailModal from './EmailModal'
import {
  ConfirmModal,
  CustomInput,
  CustomPagination,
  Toast,
  useToast
} from '@/src/components/common'

interface EmailManagerProps {
  initialTemplates: EmailTemplate[]
}

export default function EmailManager({ initialTemplates }: EmailManagerProps) {
  const router = useRouter()
  const [templates, setTemplates] = useState<EmailTemplate[]>(initialTemplates)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10
  const { toast, showToast, hideToast } = useToast()

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null)
  const [templateToReset, setTemplateToReset] = useState<EmailTemplate | null>(null)

  // Loading state
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchTemplates = async () => {
    try {
      const data = await emailAiApi.getTemplates()
      setTemplates(data)
    } catch (err) {
      console.error('Lỗi khi tải danh sách email templates:', err)
    }
  }

  const handleOpenEditModal = (template: EmailTemplate) => {
    setEditingTemplate(template)
    setIsModalOpen(true)
  }

  const handleModalSubmit = async (payload: {
    name: string
    subject: string
    body: string
    placeholders: string[]
  }) => {
    if (!editingTemplate) return
    setIsSubmitting(true)
    try {
      await emailAiApi.updateTemplate(editingTemplate._id, payload)
      showToast('Cập nhật mẫu email thành công!', 'success')
      setIsModalOpen(false)
      setEditingTemplate(null)
      await fetchTemplates()
      router.refresh()
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi gửi yêu cầu')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetConfirm = async () => {
    if (!templateToReset) return
    setIsSubmitting(true)
    try {
      await emailAiApi.resetTemplate(templateToReset._id)
      showToast('Đã khôi phục mẫu email về nội dung mặc định!', 'success')
      setTemplateToReset(null)
      await fetchTemplates()
      router.refresh()
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'Không thể khôi phục mẫu email mặc định',
        'error'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return templates
    return templates.filter((template) => {
      const meta = EMAIL_TEMPLATE_TYPE_META[template.type]
      return (
        template.name.toLowerCase().includes(q) ||
        template.subject.toLowerCase().includes(q) ||
        template.type.toLowerCase().includes(q) ||
        (meta?.label || '').toLowerCase().includes(q) ||
        (meta?.description || '').toLowerCase().includes(q)
      )
    })
  }, [templates, searchQuery])

  const totalPages = Math.ceil(filteredTemplates.length / pageSize) || 1
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const paginatedTemplates = filteredTemplates.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  )

  return (
    <div className="space-y-3">
      {/* Header toolbar: Search input + system count info (no Add Template button) */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-80">
          <CustomInput
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Tìm theo tên mẫu, loại hoặc tiêu đề email..."
            icon={<Search size={15} />}
            className="!py-1.5 !rounded-xl text-xs"
          />
        </div>
        <div className="text-xs font-semibold text-slate-500">
          Hệ thống quản lý cố định <span className="font-bold text-slate-800">{templates.length}</span> mẫu email tự động
        </div>
      </div>

      {/* Templates List */}
      <div className="space-y-3">
        {filteredTemplates.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center border shadow-xl bg-white/50 border-white/70 rounded-3xl backdrop-blur-md shadow-blue-500/5">
            <div className="p-4 mb-4 rounded-2xl bg-slate-100/80 text-slate-400 shadow-2xs">
              {searchQuery ? <Search size={36} /> : <Mail size={36} />}
            </div>
            <h3 className="text-base font-bold text-slate-800">
              {searchQuery ? 'Không tìm thấy mẫu email phù hợp' : 'Không có mẫu email nào'}
            </h3>
            <p className="max-w-sm mx-auto mt-1 text-sm text-slate-500">
              {searchQuery
                ? `Không có kết quả nào khớp với từ khóa "${searchQuery}".`
                : 'Danh sách mẫu email hệ thống sẽ tự động được đồng bộ từ máy chủ.'}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {paginatedTemplates.map((template) => (
                <EmailCard
                  key={template._id}
                  template={template}
                  onEdit={() => handleOpenEditModal(template)}
                  onReset={() => setTemplateToReset(template)}
                />
              ))}
            </div>

            {filteredTemplates.length > pageSize && (
              <div className="overflow-hidden border shadow-xs rounded-2xl border-white/70">
                <CustomPagination
                  currentPage={safeCurrentPage}
                  totalPages={totalPages}
                  totalItems={filteredTemplates.length}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Form Modal */}
      <EmailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingTemplate(null)
        }}
        onSubmit={handleModalSubmit}
        initialTemplate={editingTemplate}
        isSubmitting={isSubmitting}
      />

      {/* Reset to Default Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(templateToReset)}
        onClose={() => setTemplateToReset(null)}
        onConfirm={handleResetConfirm}
        title="Khôi phục mẫu email mặc định"
        description={`Bạn có chắc muốn khôi phục mẫu "${templateToReset?.name || ''}" về tiêu đề và nội dung mặc định ban đầu của hệ thống?`}
        confirmText="Khôi phục"
        cancelText="Hủy"
        variant="warning"
        isLoading={isSubmitting}
      />

      {/* Standard Toast Notification */}
      <Toast toast={toast} onClose={hideToast} />
    </div>
  )
}
