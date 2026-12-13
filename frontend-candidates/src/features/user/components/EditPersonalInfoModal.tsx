"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2, Check, Loader2 } from "lucide-react";
import { CandidateProfile, SocialLinkItem } from "../types/profile.types";
import { profileApi } from "../services/user.api";
import { useActiveProfile } from "../context/ActiveProfileContext";
import RichTextEditor from "@/src/components/common/RichTextEditor";

interface EditPersonalInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: CandidateProfile | null;
  defaultName?: string;
  defaultPhone?: string;
  onSuccess: (updatedData: any) => void;
}

const PLATFORM_OPTIONS = [
  "GitHub",
  "LinkedIn",
  "Portfolio",
  "Facebook",
  "Twitter / X",
  "GitLab",
  "Website khác",
];

export default function EditPersonalInfoModal({
  isOpen,
  onClose,
  profile,
  defaultName = "",
  defaultPhone = "",
  onSuccess,
}: EditPersonalInfoModalProps) {
  const { saveProfile } = useActiveProfile();
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [summary, setSummary] = useState("");
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([]);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizePhone = (raw: string) => raw.replace(/[\s.-]/g, "").trim();

  const validatePhone = (raw: string): string | null => {
    const cleaned = normalizePhone(raw);
    if (!cleaned) {
      return "Vui lòng nhập số điện thoại liên hệ (bắt buộc để nhận mã OTP).";
    }
    const vnPhoneRegex = /^(0|\+?84)(3|5|7|8|9)\d{8}$/;
    const e164Regex = /^\+[1-9]\d{7,14}$/;
    if (!vnPhoneRegex.test(cleaned) && !e164Regex.test(cleaned)) {
      return "Số điện thoại không đúng định dạng (VD: 0987654321 hoặc +84987654321).";
    }
    return null;
  };

  useEffect(() => {
    if (isOpen) {
      setHeadline(profile?.headline || "");
      setAddress(profile?.address || "");
      setSummary(profile?.summary || "");
      setSocialLinks(profile?.socialLinks ? [...profile.socialLinks] : []);
      setPhoneError(null);
      setSubmitError(null);

      const existingName =
        typeof profile?.userId === "object" && profile?.userId !== null
          ? (profile.userId as any).name
          : defaultName;
      setName(existingName || "");

      const existingPhone =
        typeof profile?.userId === "object" && profile?.userId !== null
          ? (profile.userId as any).phone
          : defaultPhone;
      setPhone(existingPhone || "");
    }
  }, [profile, isOpen, defaultName, defaultPhone]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddSocialLink = () => {
    setSocialLinks((prev) => [...prev, { platform: "GitHub", url: "" }]);
  };

  const handleRemoveSocialLink = (index: number) => {
    setSocialLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSocialChange = (
    index: number,
    field: "platform" | "url",
    value: string
  ) => {
    setSocialLinks((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationError = validatePhone(phone);
    if (validationError) {
      setPhoneError(validationError);
      return;
    }

    setPhoneError(null);
    setIsSubmitting(true);
    try {
      const cleanSocialLinks = socialLinks.filter((s) => s.url.trim() !== "");
      let normalizedPhone = normalizePhone(phone);
      if (normalizedPhone.startsWith("84")) {
        normalizedPhone = `+${normalizedPhone}`;
      }

      const payload = {
        name: name.trim(),
        headline: headline.trim(),
        phone: normalizedPhone,
        address: address.trim(),
        summary: summary.trim(),
        socialLinks: cleanSocialLinks,
      };

      const response = await saveProfile(payload);

      const updatedData = (response as any)?.data || response || payload;

      onSuccess(updatedData);
      onClose();
    } catch (error: any) {
      console.error("Cập nhật thông tin cá nhân thất bại:", error);
      setSubmitError(
        error?.message || "Không thể lưu thông tin cá nhân. Vui lòng thử lại."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div
        className="relative bg-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150 text-slate-900 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 shrink-0">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Chỉnh sửa thông tin cá nhân & Giới thiệu
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cập nhật họ tên, chức danh, số điện thoại và liên kết hồ sơ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1">
          {submitError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-600">
              {submitError}
            </div>
          )}
          {/* Họ và tên & Chức danh */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Họ và tên <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Nguyễn Văn A"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Chức danh nghề nghiệp <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="VD: Full-Stack Developer"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Số điện thoại & Địa chỉ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Số điện thoại liên hệ <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (phoneError) setPhoneError(null);
                }}
                placeholder="VD: 0987654321"
                className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 outline-none transition-all ${
                  phoneError
                    ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500"
                    : "border-slate-200 focus:ring-blue-500/20 focus:border-blue-500"
                }`}
              />
              {phoneError && (
                <p className="text-[11px] font-semibold text-rose-600">{phoneError}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Địa chỉ / Khu vực sinh sống
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="VD: Quận Gò Vấp, TP. Hồ Chí Minh"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Giới thiệu bản thân */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Giới thiệu bản thân
            </label>
            <RichTextEditor
              value={summary}
              onChange={(val) => setSummary(val)}
              placeholder="Nêu ngắn gọn kinh nghiệm, kỹ năng thế mạnh và định hướng làm việc..."
              height={360}
            />
          </div>

          {/* Liên kết mạng xã hội */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Liên kết mạng xã hội & Portfolio
              </label>
              <button
                type="button"
                onClick={handleAddSocialLink}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                <Plus size={14} /> Thêm liên kết
              </button>
            </div>

            {socialLinks.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-1">
                Chưa có liên kết nào. Bấm &quot;Thêm liên kết&quot; để bổ sung GitHub, LinkedIn, Portfolio.
              </p>
            ) : (
              <div className="space-y-2.5">
                {socialLinks.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={item.platform}
                      onChange={(e) => handleSocialChange(idx, "platform", e.target.value)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white shrink-0"
                    >
                      {PLATFORM_OPTIONS.map((plat) => (
                        <option key={plat} value={plat}>
                          {plat}
                        </option>
                      ))}
                    </select>

                    <input
                      type="url"
                      value={item.url}
                      onChange={(e) => handleSocialChange(idx, "url", e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white font-medium"
                    />

                    <button
                      type="button"
                      onClick={() => handleRemoveSocialLink(idx)}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      title="Xóa link này"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons - Sticky pinned bottom */}
          <div className="sticky bottom-0 z-10 bg-white flex items-center justify-end gap-3 pt-4 pb-1 border-t border-[#e6eff8]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-[#c7dcf0] text-[#3b526b] font-bold text-xs hover:bg-[#f5f9fe] disabled:opacity-50 cursor-pointer transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl tc-btn-primary text-white font-extrabold text-xs disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Check size={14} />
                  <span>Lưu thay đổi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}