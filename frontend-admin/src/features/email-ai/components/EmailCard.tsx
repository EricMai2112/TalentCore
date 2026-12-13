import {
  BellRing,
  Calendar,
  FileText,
  KeyRound,
  Mail,
  MailCheck,
  Pencil,
  RotateCcw,
  ShieldCheck,
  UserPlus,
  UserRoundCheck,
  XCircle,
} from "lucide-react";
import {
  EMAIL_TEMPLATE_TYPE_META,
  EmailTemplate,
  EmailTemplateType,
} from "../types/email-ai.types";

interface EmailCardProps {
  template: EmailTemplate;
  onEdit: () => void;
  onReset: () => void;
}

export default function EmailCard({ template, onEdit, onReset }: EmailCardProps) {
  const formattedDate = template.updatedAt
    ? new Date(template.updatedAt).toISOString().split("T")[0]
    : "";

  const getTypeConfig = (type: EmailTemplateType) => {
    const meta = EMAIL_TEMPLATE_TYPE_META[type];
    const label = meta?.label || type;
    const description = meta?.description || "";

    switch (type) {
      case EmailTemplateType.WELCOME_EMPLOYEE:
        return {
          label,
          description,
          badgeStyle: "bg-sky-50 text-sky-700 border border-sky-100",
          iconBoxStyle: "bg-sky-50 text-sky-600",
          Icon: UserPlus,
        };
      case EmailTemplateType.INTERVIEW_INVITATION:
        return {
          label,
          description,
          badgeStyle: "bg-blue-50 text-blue-700 border border-blue-100",
          iconBoxStyle: "bg-blue-50 text-blue-600",
          Icon: Calendar,
        };
      case EmailTemplateType.INTERVIEW_REMINDER:
        return {
          label,
          description,
          badgeStyle: "bg-amber-50 text-amber-700 border border-amber-100",
          iconBoxStyle: "bg-amber-50 text-amber-600",
          Icon: BellRing,
        };
      case EmailTemplateType.REJECTION:
        return {
          label,
          description,
          badgeStyle: "bg-rose-50 text-rose-700 border border-rose-100",
          iconBoxStyle: "bg-rose-50 text-rose-600",
          Icon: XCircle,
        };
      case EmailTemplateType.OFFER_LETTER:
        return {
          label,
          description,
          badgeStyle: "bg-emerald-50 text-emerald-700 border border-emerald-100",
          iconBoxStyle: "bg-emerald-50 text-emerald-600",
          Icon: FileText,
        };
      case EmailTemplateType.RE_ENGAGEMENT_INVITATION:
        return {
          label,
          description,
          badgeStyle: "bg-violet-50 text-violet-700 border border-violet-100",
          iconBoxStyle: "bg-violet-50 text-violet-600",
          Icon: UserRoundCheck,
        };
      case EmailTemplateType.FORGOT_PASSWORD_LINK:
        return {
          label,
          description,
          badgeStyle: "bg-indigo-50 text-indigo-700 border border-indigo-100",
          iconBoxStyle: "bg-indigo-50 text-indigo-600",
          Icon: KeyRound,
        };
      case EmailTemplateType.FORGOT_PASSWORD_OTP:
        return {
          label,
          description,
          badgeStyle: "bg-purple-50 text-purple-700 border border-purple-100",
          iconBoxStyle: "bg-purple-50 text-purple-600",
          Icon: ShieldCheck,
        };
      case EmailTemplateType.EMAIL_VERIFICATION:
        return {
          label,
          description,
          badgeStyle: "bg-teal-50 text-teal-700 border border-teal-100",
          iconBoxStyle: "bg-teal-50 text-teal-600",
          Icon: MailCheck,
        };
      default:
        return {
          label,
          description,
          badgeStyle: "bg-slate-100 text-slate-700 border border-slate-200",
          iconBoxStyle: "bg-slate-100 text-slate-600",
          Icon: Mail,
        };
    }
  };

  const { label, description, badgeStyle, iconBoxStyle, Icon } = getTypeConfig(template.type);

  const displayLimit = 5;
  const placeholdersToDisplay = (template.placeholders || []).slice(0, displayLimit);
  const remainingCount = (template.placeholders || []).length - displayLimit;

  return (
    <div className="bg-white/70 backdrop-blur-md border border-white/80 rounded-3xl p-5 sm:p-5 shadow-xs hover:shadow-md hover:bg-white/85 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-4 flex-grow min-w-0">
        {/* Icon representation */}
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs ${iconBoxStyle}`}
        >
          <Icon size={22} />
        </div>

        {/* Text information */}
        <div className="space-y-1.5 flex-grow min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-slate-900 text-base truncate">
              {template.name}
            </h3>
            <span
              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${badgeStyle}`}
            >
              {label}
            </span>
            {formattedDate && (
              <span className="text-xs text-slate-400">
                Cập nhật {formattedDate}
              </span>
            )}
          </div>

          {description && (
            <p className="text-xs text-slate-500">{description}</p>
          )}

          {/* Placeholders list */}
          {placeholdersToDisplay.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 pt-0.5">
              {placeholdersToDisplay.map((p, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-white/80 border border-slate-200/80 text-slate-700 rounded-lg font-mono text-[11px] shadow-3xs"
                >
                  {"{{" + p.replace(/[{}]/g, "") + "}}"}
                </span>
              ))}
              {remainingCount > 0 && (
                <span className="text-xs text-slate-400 font-semibold pl-1">
                  +{remainingCount}
                </span>
              )}
            </div>
          ) : (
            <div className="text-xs text-slate-400 italic">
              Không sử dụng placeholders
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons: Edit & Reset to Default only */}
      <div className="flex items-center gap-1 shrink-0 self-end sm:self-center border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
        <button
          type="button"
          onClick={onReset}
          className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all cursor-pointer shadow-2xs"
          title="Khôi phục nội dung mặc định"
        >
          <RotateCcw size={16} />
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all cursor-pointer shadow-2xs"
          title="Chỉnh sửa mẫu email"
        >
          <Pencil size={16} />
        </button>
      </div>
    </div>
  );
}
