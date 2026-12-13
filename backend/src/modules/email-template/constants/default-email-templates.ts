import { EmailTemplateType } from '../schemas/email-template.schema';

export interface DefaultSystemEmailTemplate {
  type: EmailTemplateType;
  name: string;
  subject: string;
  body: string;
  placeholders: string[];
}

export const DEFAULT_SYSTEM_EMAIL_TEMPLATES: DefaultSystemEmailTemplate[] = [
  {
    type: EmailTemplateType.WELCOME_EMPLOYEE,
    name: 'Chào mừng nhân viên mới',
    subject:
      '[TalentCore] - Chào mừng bạn đến với TalentCore – Thông tin tài khoản',
    body:
      'Xin chào {{fullName}},\n\n' +
      'Tài khoản của bạn đã được tạo thành công trên hệ thống tuyển dụng TalentCore với vai trò {{role}}.\n\n' +
      'Vui lòng sử dụng thông tin đăng nhập bên dưới để truy cập vào hệ thống và đổi mật khẩu ở lần đăng nhập đầu tiên.',
    placeholders: ['fullName', 'email', 'role', 'password', 'loginUrl'],
  },
  {
    type: EmailTemplateType.INTERVIEW_INVITATION,
    name: 'Thư mời phỏng vấn',
    subject: '[TalentCore] Thư mời phỏng vấn - Vị trí {{jobTitle}}',
    body:
      'Chào {{candidateName}},\n\n' +
      '{{companyName}} trân trọng thông báo lịch phỏng vấn cho vị trí {{jobTitle}} của bạn đã được sắp xếp và phê duyệt.\n\n' +
      'Thời gian: {{interviewTime}} ngày {{interviewDate}} ({{interviewType}}).\n' +
      'Vui lòng kiểm tra thông tin chi tiết và truy cập hệ thống để xác nhận tham gia buổi phỏng vấn trước {{confirmDeadline}}.\n\n' +
      'Trân trọng,\n{{companyName}}',
    placeholders: [
      'candidateName',
      'jobTitle',
      'companyName',
      'interviewDate',
      'interviewTime',
      'interviewType',
      'meetLink',
      'interviewerName',
      'confirmDeadline',
      'actionUrl',
    ],
  },
  {
    type: EmailTemplateType.INTERVIEW_REMINDER,
    name: 'Nhắc lịch phỏng vấn (trước 1 giờ)',
    subject:
      '[TalentCore] NHẮC LỊCH: Buổi phỏng vấn vị trí {{jobTitle}} sẽ diễn ra sau 1 giờ',
    body:
      'Chào {{candidateName}},\n\n' +
      'Đây là email nhắc nhở tự động từ {{companyName}}: Buổi phỏng vấn cho vị trí {{jobTitle}} của bạn sẽ bắt đầu trong vòng 1 giờ tới ({{interviewTime}} - {{interviewDate}}).\n\n' +
      'Vui lòng kiểm tra kết nối mạng, chuẩn bị thiết bị hoặc di chuyển đến địa điểm phỏng vấn đúng giờ để buổi phỏng vấn đạt kết quả tốt nhất.\n\n' +
      'Chúc bạn có một buổi phỏng vấn thành công!\n\n' +
      'Trân trọng,\n{{companyName}}',
    placeholders: [
      'candidateName',
      'jobTitle',
      'companyName',
      'interviewDate',
      'interviewTime',
      'interviewType',
      'meetLink',
      'interviewerName',
      'actionUrl',
    ],
  },
  {
    type: EmailTemplateType.REJECTION,
    name: 'Thông báo từ chối ứng viên',
    subject: '[TalentCore] Kết quả ứng tuyển vị trí {{jobTitle}}',
    body:
      'Chào {{candidateName}},\n\n' +
      'Cảm ơn bạn đã dành thời gian ứng tuyển vào vị trí {{jobTitle}} tại {{companyName}}.\n\n' +
      'Sau khi xem xét kỹ lưỡng, chúng tôi rất tiếc phải thông báo rằng hồ sơ của bạn chưa phù hợp với yêu cầu hiện tại.\n\n' +
      'Chúng tôi sẽ lưu hồ sơ của bạn cho các cơ hội phù hợp trong tương lai.\n\n' +
      'Trân trọng,\n{{managerName}}',
    placeholders: [
      'candidateName',
      'jobTitle',
      'companyName',
      'managerName',
      'reason',
    ],
  },
  {
    type: EmailTemplateType.OFFER_LETTER,
    name: 'Thư mời nhận việc (Offer Letter)',
    subject:
      '[TalentCore] Thư mời nhận việc - Vị trí {{jobTitle}} - {{candidateName}}',
    body:
      'Kính gửi {{candidateName}},\n\n' +
      'Thay mặt Ban lãnh đạo cùng tập thể {{companyName}}, chúng tôi xin chúc mừng bạn đã xuất sắc vượt qua các vòng phỏng vấn và đánh giá chuyên môn vừa qua.\n\n' +
      'Chúng tôi trân trọng gửi đến bạn lời mời gia nhập đội ngũ {{companyName}} cho vị trí {{jobTitle}}.\n\n' +
      'Vui lòng đăng nhập vào hệ thống TalentCore để xem toàn văn thư mời nhận việc và phản hồi trước ngày {{expirationDate}}.\n\n' +
      'Trân trọng,\nPhòng Nhân sự {{companyName}}',
    placeholders: [
      'candidateName',
      'jobTitle',
      'companyName',
      'salary',
      'startDate',
      'expirationDate',
      'workLocation',
      'contractType',
      'actionUrl',
    ],
  },
  {
    type: EmailTemplateType.RE_ENGAGEMENT_INVITATION,
    name: 'Mời tái ứng tuyển (Candidate Rediscovery)',
    subject:
      '[TalentCore] Lời mời cơ hội việc làm mới: {{jobTitle}} - Dành riêng cho {{candidateName}}',
    body:
      'Kính gửi {{candidateName}},\n\n' +
      'Dựa trên hồ sơ năng lực rất ấn tượng và kết quả đánh giá nổi bật của bạn ở đợt tuyển dụng trước, Bộ phận Tuyển dụng TalentCore trân trọng gửi đến bạn lời mời tham gia ứng tuyển cơ hội mới cho vị trí {{jobTitle}}.\n\n' +
      'Bạn không cần phải chuẩn bị hay nộp lại hồ sơ từ đầu. Chỉ cần bấm vào nút bên dưới để xem toàn bộ thông tin chi tiết và Xác nhận tham gia ứng tuyển (1-Click) bằng hồ sơ đã có của bạn.\n\n' +
      'Trân trọng,\nBan Tuyển dụng & Phát triển Nhân tài TalentCore',
    placeholders: [
      'candidateName',
      'jobTitle',
      'departmentName',
      'salaryRange',
      'customNote',
      'expiresAtDate',
      'invitationUrl',
    ],
  },
  {
    type: EmailTemplateType.FORGOT_PASSWORD_LINK,
    name: 'Đặt lại mật khẩu (Web - Liên kết)',
    subject: '[TalentCore] Yêu cầu đặt lại mật khẩu tài khoản',
    body:
      'Chào {{candidateName}},\n\n' +
      'Hệ thống tuyển dụng TalentCore nhận được yêu cầu đặt lại mật khẩu cho tài khoản: {{email}}.\n\n' +
      'Vui lòng nhấn vào nút "Đặt lại mật khẩu" bên dưới để tiến hành thiết lập mật khẩu mới (liên kết có hiệu lực trong {{expireMinutes}} phút).\n\n' +
      'Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email. Mật khẩu hiện tại của bạn vẫn được bảo vệ an toàn.\n\n' +
      'Trân trọng,\nĐội ngũ TalentCore',
    placeholders: ['candidateName', 'email', 'actionUrl', 'expireMinutes'],
  },
  {
    type: EmailTemplateType.FORGOT_PASSWORD_OTP,
    name: 'Mã OTP đặt lại mật khẩu (Mobile)',
    subject: '[TalentCore] Mã xác thực đặt lại mật khẩu (OTP)',
    body:
      'Chào {{candidateName}},\n\n' +
      'Hệ thống TalentCore đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản: {{email}}.\n\n' +
      'Mã xác thực OTP của bạn là: {{otp}}. Mã có hiệu lực trong vòng {{expireMinutes}} phút. Vì lý do bảo mật, vui lòng không chia sẻ mã này cho bất kỳ ai.\n\n' +
      'Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.\n\n' +
      'Trân trọng,\nĐội ngũ TalentCore',
    placeholders: ['candidateName', 'email', 'otp', 'expireMinutes'],
  },
  {
    type: EmailTemplateType.EMAIL_VERIFICATION,
    name: 'Xác thực email đăng ký tài khoản',
    subject: '[TalentCore] Xác thực địa chỉ email đăng ký tài khoản',
    body:
      'Chào {{candidateName}},\n\n' +
      'Cảm ơn bạn đã đăng ký tài khoản ứng viên trên hệ thống tuyển dụng TalentCore với email: {{email}}.\n\n' +
      'Vui lòng nhấn vào nút "Xác thực email ngay" bên dưới để hoàn tất kích hoạt tài khoản (liên kết có hiệu lực trong {{expireMinutes}} phút).\n\n' +
      'Nếu bạn không thực hiện đăng ký này, vui lòng bỏ qua email.\n\n' +
      'Trân trọng,\nĐội ngũ TalentCore',
    placeholders: ['candidateName', 'email', 'actionUrl', 'expireMinutes'],
  },
];

export const DEFAULT_SYSTEM_EMAIL_TEMPLATE_MAP: Record<
  EmailTemplateType,
  DefaultSystemEmailTemplate
> = DEFAULT_SYSTEM_EMAIL_TEMPLATES.reduce(
  (acc, item) => {
    acc[item.type] = item;
    return acc;
  },
  {} as Record<EmailTemplateType, DefaultSystemEmailTemplate>,
);

export const SYSTEM_EMAIL_TEMPLATE_ORDER: EmailTemplateType[] =
  DEFAULT_SYSTEM_EMAIL_TEMPLATES.map((t) => t.type);
