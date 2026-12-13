export enum EmailTemplateType {
  WELCOME_EMPLOYEE = "WELCOME_EMPLOYEE",
  INTERVIEW_INVITATION = "INTERVIEW_INVITATION",
  INTERVIEW_REMINDER = "INTERVIEW_REMINDER",
  REJECTION = "REJECTION",
  OFFER_LETTER = "OFFER_LETTER",
  RE_ENGAGEMENT_INVITATION = "RE_ENGAGEMENT_INVITATION",
  FORGOT_PASSWORD_LINK = "FORGOT_PASSWORD_LINK",
  FORGOT_PASSWORD_OTP = "FORGOT_PASSWORD_OTP",
  EMAIL_VERIFICATION = "EMAIL_VERIFICATION",
}

export interface EmailTemplate {
  _id: string;
  name: string;
  type: EmailTemplateType;
  subject: string;
  body: string;
  placeholders: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateEmailTemplateDto {
  name?: string;
  subject?: string;
  body?: string;
  placeholders?: string[];
}

export interface EmailTemplateTypeMetadata {
  label: string;
  description: string;
  allowedPlaceholders: string[];
}

export const EMAIL_TEMPLATE_TYPE_META: Record<
  EmailTemplateType,
  EmailTemplateTypeMetadata
> = {
  [EmailTemplateType.WELCOME_EMPLOYEE]: {
    label: "Chào mừng nhân viên",
    description: "Gửi tự động khi HR tạo tài khoản nhân viên hoặc trưởng phòng mới",
    allowedPlaceholders: ["fullName", "email", "role", "password", "loginUrl"],
  },
  [EmailTemplateType.INTERVIEW_INVITATION]: {
    label: "Mời phỏng vấn",
    description: "Gửi cho ứng viên khi HR duyệt và gửi lịch phỏng vấn",
    allowedPlaceholders: [
      "candidateName",
      "jobTitle",
      "companyName",
      "interviewDate",
      "interviewTime",
      "interviewType",
      "meetLink",
      "interviewerName",
      "confirmDeadline",
      "actionUrl",
    ],
  },
  [EmailTemplateType.INTERVIEW_REMINDER]: {
    label: "Nhắc lịch phỏng vấn",
    description: "Cron tự động nhắc ứng viên trước giờ phỏng vấn 1 tiếng",
    allowedPlaceholders: [
      "candidateName",
      "jobTitle",
      "companyName",
      "interviewDate",
      "interviewTime",
      "interviewType",
      "meetLink",
      "interviewerName",
      "actionUrl",
    ],
  },
  [EmailTemplateType.REJECTION]: {
    label: "Từ chối ứng viên",
    description: "Gửi khi từ chối hồ sơ ứng tuyển hoặc duyệt hủy lịch phỏng vấn",
    allowedPlaceholders: [
      "candidateName",
      "jobTitle",
      "companyName",
      "managerName",
      "reason",
    ],
  },
  [EmailTemplateType.OFFER_LETTER]: {
    label: "Offer Letter",
    description: "Mẫu mặc định cho email gửi thư mời nhận việc tới ứng viên",
    allowedPlaceholders: [
      "candidateName",
      "jobTitle",
      "companyName",
      "salary",
      "startDate",
      "expirationDate",
      "workLocation",
      "contractType",
      "actionUrl",
    ],
  },
  [EmailTemplateType.RE_ENGAGEMENT_INVITATION]: {
    label: "Mời tái ứng tuyển",
    description: "Gửi lời mời ứng tuyển 1-Click cho ứng viên tiềm năng cũ",
    allowedPlaceholders: [
      "candidateName",
      "jobTitle",
      "departmentName",
      "salaryRange",
      "customNote",
      "expiresAtDate",
      "invitationUrl",
    ],
  },
  [EmailTemplateType.FORGOT_PASSWORD_LINK]: {
    label: "Đặt lại mật khẩu (Web)",
    description: "Gửi liên kết đặt lại mật khẩu cho ứng viên trên trình duyệt web",
    allowedPlaceholders: ["candidateName", "email", "actionUrl", "expireMinutes"],
  },
  [EmailTemplateType.FORGOT_PASSWORD_OTP]: {
    label: "OTP quên mật khẩu (Mobile)",
    description: "Gửi mã xác thực OTP đặt lại mật khẩu trên ứng dụng di động",
    allowedPlaceholders: ["candidateName", "email", "otp", "expireMinutes"],
  },
  [EmailTemplateType.EMAIL_VERIFICATION]: {
    label: "Xác thực đăng ký",
    description: "Gửi liên kết xác thực địa chỉ email khi ứng viên đăng ký tài khoản mới",
    allowedPlaceholders: ["candidateName", "email", "actionUrl", "expireMinutes"],
  },
};
