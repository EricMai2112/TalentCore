"use client";

import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Check, Loader2, AlertTriangle, Mail } from "lucide-react";
import {
  EMAIL_TEMPLATE_TYPE_META,
  EmailTemplate,
} from "../types/email-ai.types";
import { CustomInput, CustomTextarea } from "@/src/components/common";

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    subject: string;
    body: string;
    placeholders: string[];
  }) => Promise<void>;
  initialTemplate: EmailTemplate | null;
  isSubmitting: boolean;
}

export default function EmailModal(props: EmailModalProps) {
  if (!props.isOpen || !props.initialTemplate || typeof document === "undefined") {
    return null;
  }

  return (
    <EmailModalInner
      key={`${props.initialTemplate._id}-${props.initialTemplate.updatedAt}`}
      {...props}
      template={props.initialTemplate}
    />
  );
}

function EmailModalInner({
  onClose,
  onSubmit,
  template,
  isSubmitting,
}: EmailModalProps & { template: EmailTemplate }) {
  const [templateName, setTemplateName] = useState(template.name);
  const [subject, setSubject] = useState(template.subject);
  const [body, setBody] = useState(template.body);
  const [error, setError] = useState<string | null>(null);

  const subjectInputRef = useRef<HTMLInputElement>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const activeFieldRef = useRef<"subject" | "body" | null>(null);

  const typeMeta = EMAIL_TEMPLATE_TYPE_META[template.type];
  const allowedPlaceholders = typeMeta?.allowedPlaceholders || template.placeholders || [];

  const handleFocus = (field: "subject" | "body") => {
    activeFieldRef.current = field;
  };

  const handleInsertPlaceholder = (placeholder: string) => {
    const activeField = activeFieldRef.current || "body";
    const tag = `{{${placeholder}}}`;

    if (activeField === "subject") {
      const input = subjectInputRef.current;
      if (!input) return;

      const start = input.selectionStart ?? subject.length;
      const end = input.selectionEnd ?? subject.length;
      const newValue = subject.substring(0, start) + tag + subject.substring(end);
      setSubject(newValue);

      const newCursorPos = start + tag.length;
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    } else {
      const textarea = bodyTextareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart ?? body.length;
      const end = textarea.selectionEnd ?? body.length;
      const newValue = body.substring(0, start) + tag + body.substring(end);
      setBody(newValue);

      const newCursorPos = start + tag.length;
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    }
  };

  const extractPlaceholders = (subjectText: string, bodyText: string): string[] => {
    const regex = /\{\{([^}]+)\}\}/g;
    const placeholders = new Set<string>();
    let match;

    while ((match = regex.exec(subjectText)) !== null) {
      placeholders.add(match[1].trim());
    }
    while ((match = regex.exec(bodyText)) !== null) {
      placeholders.add(match[1].trim());
    }

    return Array.from(placeholders);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!templateName.trim()) {
      setError("Tên mẫu email không được để trống");
      return;
    }
    if (!subject.trim()) {
      setError("Tiêu đề email không được để trống");
      return;
    }
    if (!body.trim()) {
      setError("Nội dung email không được để trống");
      return;
    }

    const placeholders = extractPlaceholders(subject, body);

    try {
      await onSubmit({
        name: templateName.trim(),
        subject: subject.trim(),
        body: body.trim(),
        placeholders,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Đã xảy ra lỗi");
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Full Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div
        className="relative bg-white/95 backdrop-blur-2xl rounded-3xl w-full max-w-3xl shadow-2xl shadow-blue-500/10 border border-white/90 overflow-hidden flex flex-col max-h-[90vh] z-10 text-slate-900 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white/80 sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
              <Mail size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Chỉnh sửa mẫu Email
              </h3>
              <p className="text-xs text-slate-500">
                {typeMeta?.description || "Chỉnh sửa nội dung email gửi tự động của hệ thống"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <form
          onSubmit={handleFormSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4 [scrollbar-width:thin]"
        >
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-2 text-red-800 text-xs">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Form row 1: Template Name and Locked System Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CustomInput
              label="Tên mẫu email"
              required
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Tên hiển thị của mẫu email"
            />

            <CustomInput
              label="Loại email hệ thống"
              value={typeMeta?.label || template.type}
              disabled
              readOnly
            />
          </div>

          {/* Form row 2: Subject */}
          <CustomInput
            ref={subjectInputRef}
            label="Tiêu đề email"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            onFocus={() => handleFocus("subject")}
            placeholder="[TalentCore] Tiêu đề email..."
          />

          {/* Form row 3: Body / Content */}
          <CustomTextarea
            ref={bodyTextareaRef}
            label="Nội dung email"
            required
            rows={8}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onFocus={() => handleFocus("body")}
            placeholder="Nhập nội dung email..."
          />

          {/* Form row 4: Allowed Placeholders for this exact email type */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Biến có sẵn cho loại email này (nhấn để chèn)
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5 p-3.5 bg-slate-50/80 border border-slate-100 rounded-2xl">
              {allowedPlaceholders.map((placeholder) => (
                <button
                  key={placeholder}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleInsertPlaceholder(placeholder);
                  }}
                  className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 text-indigo-600 hover:text-indigo-700 hover:border-indigo-300 rounded-lg shadow-3xs cursor-pointer transition-all hover:scale-102"
                >
                  {"{{" + placeholder + "}}"}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 backdrop-blur-md flex items-center justify-end gap-3 sticky bottom-0 z-10 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-3xs cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleFormSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-blue-500/20 cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Check size={16} />
            )}
            <span>Lưu thay đổi</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
