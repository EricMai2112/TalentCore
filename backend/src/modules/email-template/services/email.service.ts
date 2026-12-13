import { Injectable, Logger } from '@nestjs/common';
import { SendEmailCommand, SESClient } from '@aws-sdk/client-ses';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  EmailTemplate,
  EmailTemplateDocument,
  EmailTemplateType,
} from '../schemas/email-template.schema';
import { DEFAULT_SYSTEM_EMAIL_TEMPLATE_MAP } from '../constants/default-email-templates';

function cleanEnv(val?: string): string {
  return (val || '').replace(/^['"]|['"]$/g, '').trim();
}

@Injectable()
export class EmailService {
  private sesClient: SESClient;
  private readonly logger = new Logger(EmailService.name);
  private fromAddress: string;
  private adminUrl: string;
  private candidateUrl: string;

  constructor(
    @InjectModel(EmailTemplate.name)
    private emailTemplateModel: Model<EmailTemplateDocument>,
  ) {
    const region = cleanEnv(process.env.AWS_REGION) || 'ap-southeast-1';
    const accessKeyId = cleanEnv(process.env.AWS_ACCESS_KEY_ID);
    const secretAccessKey = cleanEnv(process.env.AWS_SECRET_ACCESS_KEY);
    this.fromAddress = cleanEnv(process.env.SES_FROM_ADDRESS) || 'mait58674@gmail.com';
    this.adminUrl = cleanEnv(process.env.ADMIN_URL) || 'http://localhost:3000';
    this.candidateUrl = cleanEnv(process.env.CANDIDATE_URL) || 'http://localhost:3001';

    this.sesClient = new SESClient({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  replacePlaceholders(
    template: string,
    placeholders: Record<string, string>,
  ): string {
    let result = template;
    for (const [key, value] of Object.entries(placeholders)) {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'gi');
      result = result.replace(regex, value ?? '');
    }
    return result;
  }

  private async getTemplateByType(type: EmailTemplateType): Promise<{
    subject: string;
    body: string;
  }> {
    const defaultTpl = DEFAULT_SYSTEM_EMAIL_TEMPLATE_MAP[type];
    try {
      const doc = await this.emailTemplateModel
        .findOne({ type })
        .sort({ updatedAt: -1 })
        .lean()
        .exec();

      if (doc) {
        return {
          subject: doc.subject || defaultTpl.subject,
          body: doc.body || defaultTpl.body,
        };
      }
    } catch (err: any) {
      this.logger.warn(
        `[EmailTemplate] Không thể truy vấn template "${type}", dùng nội dung mặc định: ${err?.message || err}`,
      );
    }

    return {
      subject: defaultTpl.subject,
      body: defaultTpl.body,
    };
  }

  generateHtmlEmail(data: {
    title: string;
    fullName: string;
    bodyText: string;
    email: string;
    role: string;
    password?: string;
    loginUrl: string;
  }): string {
    const logoUrl =
      cleanEnv(process.env.PUBLIC_LOGO_URL) ||
      'https://raw.githubusercontent.com/EricMai2112/TalentCore/dev/frontend-admin/public/demo/logo-talentcore-02.png';

    const formattedBody = data.bodyText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => `<p style="margin: 0 0 12px 0; line-height: 1.6; color: #334155;">${line}</p>`)
      .join('');

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 40px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.03); border: 1px solid #e2e8f0;">
          
          <!-- Top Gradient Bar -->
          <tr>
            <td style="height: 6px; background: linear-gradient(90deg, #2563eb, #4f46e5, #06b6d4);"></td>
          </tr>

          <!-- Header Logo / Brand (Căn giữa) -->
          <tr>
            <td align="center" style="padding: 32px 36px 20px 36px; text-align: center;">
              <a href="${data.loginUrl}" target="_blank" style="text-decoration: none; display: inline-block;">
                <img
                  src="${logoUrl}"
                  alt="TalentCore"
                  width="180"
                  style="max-width: 180px; height: auto; display: block; margin: 0 auto; border: 0; outline: none; text-decoration: none;"
                />
              </a>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding: 0 36px;">
              <div style="border-bottom: 1px solid #f1f5f9;"></div>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 28px 36px 20px 36px;">
              <h2 style="margin: 0 0 18px 0; font-size: 20px; font-weight: 700; color: #0f172a;">
                Chào mừng bạn gia nhập TalentCore
              </h2>
              
              <div style="font-size: 15px; color: #334155;">
                ${formattedBody}
              </div>

              <!-- Credentials Box -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 24px 0; background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;">
                <tr>
                  <td style="padding: 16px 20px; background-color: #eff6ff; border-bottom: 1px solid #dbeafe;">
                    <span style="font-size: 13px; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 0.5px;">
                      Thông tin tài khoản của bạn
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 18px 20px;">
                    <table width="100%" border="0" cellspacing="0" cellpadding="6" style="font-size: 14px;">
                      <tr>
                        <td width="120" style="color: #64748b; font-weight: 500;">Email đăng nhập:</td>
                        <td style="color: #0f172a; font-weight: 600;">${data.email}</td>
                      </tr>
                      <tr>
                        <td style="color: #64748b; font-weight: 500;">Vai trò:</td>
                        <td style="color: #2563eb; font-weight: 600;">${data.role}</td>
                      </tr>
                      ${
                        data.password
                          ? `
                      <tr>
                        <td style="color: #64748b; font-weight: 500;">Mật khẩu:</td>
                        <td style="color: #0f172a; font-family: monospace; font-weight: 700; font-size: 15px; letter-spacing: 1px;">
                          <span style="background-color: #e2e8f0; padding: 2px 8px; border-radius: 6px;">${data.password}</span>
                        </td>
                      </tr>
                      `
                          : ''
                      }
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Call To Action Button -->
              <div style="text-align: center; margin: 32px 0 20px 0;">
                <a href="${data.loginUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 600; padding: 12px 32px; border-radius: 10px; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);">
                  Đăng nhập vào hệ thống &rarr;
                </a>
              </div>

              <p style="margin: 20px 0 0 0; font-size: 13px; color: #94a3b8; text-align: center;">
                * Nếu bạn gặp bất kỳ vấn đề nào khi đăng nhập, vui lòng liên hệ với bộ phận quản trị hệ thống để được hỗ trợ.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 36px 32px 36px; background-color: #fafbfc; border-top: 1px solid #f1f5f9; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #64748b; font-weight: 500;">
                TalentCore &bull; Nền tảng tuyển dụng thông minh
              </p>
              <p style="margin: 0; font-size: 11px; color: #94a3b8; line-height: 1.5;">
                Đây là email tự động được gửi từ hệ thống. Vui lòng không trả lời trực tiếp email này.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();
  }

  /**
   * Tạo layout HTML email chuẩn mực, thẩm mỹ cao cho hệ thống TalentCore.
   * KHẮC PHỤC TRIỆT ĐỂ LỖI VỠ LAYOUT TRÊN GMAIL:
   * - Nếu bodyText đã chứa mã HTML (chẳng hạn offerLetterHtml có chứa <table>, <div>, <h3>), giữ nguyên 100% cấu trúc HTML,
   *   tuyệt đối không bọc thẻ <p> làm phá vỡ bảng và văng ra ngoài khung.
   */
  generateGeneralHtmlEmail(data: {
    title: string;
    bodyText: string;
    badgeText?: string;
    badgeColor?: string;
    infoList?: Array<{ label: string; value: string }>;
    actionUrl?: string;
    actionText?: string;
  }): string {
    const logoUrl =
      cleanEnv(process.env.PUBLIC_LOGO_URL) ||
      'https://raw.githubusercontent.com/EricMai2112/TalentCore/dev/frontend-admin/public/demo/logo-talentcore-02.png';
    const homeUrl = this.candidateUrl || 'http://localhost:3001';

    let renderedContent: string;
    // Kiểm tra xem bodyText có chứa các thẻ HTML cấu trúc không
    const isHtml = /<\/?(div|table|tr|td|h[1-6]|ul|ol|li|p)[^>]*>/i.test(data.bodyText);
    if (isHtml) {
      // ĐÃ LÀ HTML: Giữ nguyên hoàn toàn, tuyệt đối không tách dòng bọc <p>!
      renderedContent = data.bodyText;
    } else {
      // Plain text: Chia dòng thành các đoạn <p>
      renderedContent = data.bodyText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line) => {
          if (/^[-•*]\s/.test(line)) {
            return `<p style="margin: 0 0 6px 0; padding-left: 10px; line-height: 1.6; color: #334155; font-size: 15px;">${line}</p>`;
          }
          return `<p style="margin: 0 0 14px 0; line-height: 1.65; color: #334155; font-size: 15px;">${line}</p>`;
        })
        .join('');
    }

    const infoListHtml =
      data.infoList && data.infoList.length > 0
        ? `
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 22px 0; background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;">
        <tr>
          <td style="padding: 13px 20px; background-color: #eff6ff; border-bottom: 1px solid #dbeafe;">
            <span style="font-size: 13px; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 0.5px;">
              Chi tiết thông tin
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding: 16px 20px;">
            <table width="100%" border="0" cellspacing="0" cellpadding="6" style="font-size: 14px;">
              ${data.infoList
                .map(
                  (item) => `
                <tr>
                  <td width="135" style="color: #64748b; font-weight: 500; vertical-align: top; padding: 6px 0;">${item.label}:</td>
                  <td style="color: #0f172a; font-weight: 600; padding: 6px 0; word-break: break-word;">${item.value}</td>
                </tr>
              `,
                )
                .join('')}
            </table>
          </td>
        </tr>
      </table>
    `
        : '';

    const actionButtonHtml =
      data.actionUrl && data.actionText
        ? `
      <div style="text-align: center; margin: 32px 0 18px 0;">
        <a href="${data.actionUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 600; padding: 13px 32px; border-radius: 10px; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);">
          ${data.actionText} &rarr;
        </a>
      </div>
    `
        : '';

    const badgeHtml = data.badgeText
      ? `
      <div style="margin-bottom: 18px;">
        <span style="display: inline-block; background-color: ${data.badgeColor || '#2563eb'}; color: #ffffff; font-size: 12px; font-weight: 700; padding: 5px 14px; border-radius: 9999px; letter-spacing: 0.5px; text-transform: uppercase;">
          ${data.badgeText}
        </span>
      </div>
    `
      : '';

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 32px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card Container (Độ rộng 680px bao trọn nội dung offer) -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 680px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.03); border: 1px solid #e2e8f0;">
          
          <!-- Top Gradient Bar -->
          <tr>
            <td style="height: 6px; background: linear-gradient(90deg, #2563eb, #4f46e5, #06b6d4);"></td>
          </tr>

          <!-- Header Logo / Brand (Căn giữa) -->
          <tr>
            <td align="center" style="padding: 28px 36px 16px 36px; text-align: center;">
              <a href="${homeUrl}" target="_blank" style="text-decoration: none; display: inline-block;">
                <img
                  src="${logoUrl}"
                  alt="TalentCore"
                  width="180"
                  style="max-width: 180px; height: auto; display: block; margin: 0 auto; border: 0; outline: none; text-decoration: none;"
                />
              </a>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding: 0 36px;">
              <div style="border-bottom: 1px solid #f1f5f9;"></div>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 26px 36px 28px 36px; word-break: break-word;">
              ${badgeHtml}
              <div style="font-size: 15px; color: #334155;">
                ${renderedContent}
              </div>

              ${infoListHtml}
              ${actionButtonHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 22px 36px 28px 36px; background-color: #fafbfc; border-top: 1px solid #f1f5f9; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #64748b; font-weight: 500;">
                TalentCore &bull; Nền tảng tuyển dụng thông minh
              </p>
              <p style="margin: 0; font-size: 11px; color: #94a3b8; line-height: 1.5;">
                Đây là email tự động được gửi từ hệ thống. Vui lòng không trả lời trực tiếp email này.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();
  }

  /**
   * Gửi email thô trực tiếp qua AWS SES
   */
  async sendEmail(
    toAddress: string,
    subject: string,
    bodyHtml: string,
    bodyText?: string,
  ) {
    const toAddressClean = toAddress.trim();
    this.logger.log(`[AWS SES] Đang gửi mail tới ${toAddressClean} (From: ${this.fromAddress})...`);

    const command = new SendEmailCommand({
      Destination: {
        ToAddresses: [toAddressClean],
      },
      Message: {
        Subject: {
          Charset: 'UTF-8',
          Data: subject,
        },
        Body: {
          Html: {
            Charset: 'UTF-8',
            Data: bodyHtml,
          },
          ...(bodyText
            ? {
                Text: {
                  Charset: 'UTF-8',
                  Data: bodyText,
                },
              }
            : {}),
        },
      },
      Source: this.fromAddress,
    });

    try {
      const result = await this.sesClient.send(command);
      this.logger.log(
        `[AWS SES] Gửi mail bằng SES thành công! MessageId: ${result.MessageId}`,
      );
      return result;
    } catch (error: any) {
      this.logger.error(
        `[AWS SES] Lỗi gửi mail bằng SES tới ${toAddressClean}: ${error.message || error}`,
      );
      throw error;
    }
  }

  async sendWelcomeEmployeeEmail(
    user: { email: string; name: string; role: string },
    defaultPassword = '111111',
  ) {
    const template = await this.getTemplateByType(
      EmailTemplateType.WELCOME_EMPLOYEE,
    );

    const roleLabels: Record<string, string> = {
      HR_ADMIN: 'Quản trị nhân sự',
      DEPARTMENT_MANAGER: 'Trưởng phòng ban',
      EMPLOYEE: 'Nhân viên',
      CANDIDATE: 'Ứng viên',
    };
    const roleDisplay = roleLabels[user.role] || user.role;
    const loginUrl = `${this.adminUrl}/login`;

    const placeholders: Record<string, string> = {
      fullName: user.name,
      email: user.email,
      role: roleDisplay,
      password: defaultPassword,
      loginUrl: loginUrl,
    };

    const subject = template.subject;
    let body = template.body.trim();
    const splitIndex = body.indexOf('Thông tin tài khoản');
    if (splitIndex > 0) {
      body = body.substring(0, splitIndex).trim();
    }

    const renderedSubject = this.replacePlaceholders(subject, placeholders);
    const renderedBodyText = this.replacePlaceholders(body, placeholders);
    const renderedHtml = this.generateHtmlEmail({
      title: renderedSubject,
      fullName: user.name,
      bodyText: renderedBodyText,
      email: user.email,
      role: roleDisplay,
      password: defaultPassword,
      loginUrl: loginUrl,
    });

    const fullPlainText =
      `${renderedBodyText}\n\n` +
      `Thông tin tài khoản của bạn:\n` +
      `- Email đăng nhập: ${user.email}\n` +
      `- Vai trò: ${roleDisplay}\n` +
      `- Mật khẩu mặc định: ${defaultPassword}\n\n` +
      `Đăng nhập hệ thống: ${loginUrl}\n\n` +
      `* Nếu bạn gặp bất kỳ vấn đề nào khi đăng nhập, vui lòng liên hệ với bộ phận quản trị hệ thống để được hỗ trợ.\n\n` +
      `Trân trọng,\nTalentCore - Hệ thống quản lý tuyển dụng`;

    return this.sendEmail(
      user.email,
      renderedSubject,
      renderedHtml,
      fullPlainText,
    );
  }

  /**
   * Gửi email khi HR duyệt lịch phỏng vấn cho ứng viên
   */
  async sendInterviewInvitationEmail(params: {
    toEmail: string;
    candidateName: string;
    jobTitle: string;
    companyName?: string;
    interviewDate: string;
    interviewTime: string;
    interviewType: string;
    meetLink?: string;
    interviewerName?: string;
    confirmDeadline?: string;
  }) {
    if (!params.toEmail) {
      this.logger.warn('[Interview Email] Không có email ứng viên, bỏ qua gửi mail.');
      return;
    }

    const template = await this.getTemplateByType(
      EmailTemplateType.INTERVIEW_INVITATION,
    );

    const companyName = params.companyName || 'TalentCore';
    const interviewerName = params.interviewerName || 'Hội đồng phỏng vấn';
    const meetLink = params.meetLink || 'Sẽ được cập nhật trên hệ thống';
    const actionUrl = `${this.candidateUrl}/user/applications?tab=interviews`;

    const placeholders: Record<string, string> = {
      candidateName: params.candidateName,
      jobTitle: params.jobTitle,
      companyName,
      interviewDate: params.interviewDate,
      interviewTime: params.interviewTime,
      interviewType: params.interviewType,
      meetLink,
      interviewerName,
      confirmDeadline: params.confirmDeadline || 'Trước ngày diễn ra phỏng vấn',
      actionUrl,
    };

    const renderedSubject = this.replacePlaceholders(template.subject, placeholders);
    const renderedBody = this.replacePlaceholders(template.body, placeholders);

    const infoList: Array<{ label: string; value: string }> = [
      { label: 'Vị trí ứng tuyển', value: params.jobTitle },
      { label: 'Ngày phỏng vấn', value: params.interviewDate },
      { label: 'Thời gian', value: params.interviewTime },
      { label: 'Hình thức', value: params.interviewType },
    ];
    if (params.meetLink) {
      infoList.push({
        label: params.interviewType.toLowerCase().includes('online') ? 'Link phỏng vấn' : 'Địa điểm',
        value: params.meetLink,
      });
    }
    if (interviewerName) {
      infoList.push({ label: 'Người phỏng vấn', value: interviewerName });
    }

    const renderedHtml = this.generateGeneralHtmlEmail({
      title: renderedSubject,
      bodyText: renderedBody,
      badgeText: 'Thư mời phỏng vấn',
      badgeColor: '#2563eb',
      infoList,
      actionText: 'Xác nhận lịch phỏng vấn',
      actionUrl,
    });

    try {
      await this.sendEmail(params.toEmail, renderedSubject, renderedHtml, renderedBody);
      this.logger.log(`[Interview Email] Đã gửi email mời phỏng vấn tới ${params.toEmail}`);
    } catch (err: any) {
      this.logger.error(`[Interview Email] Lỗi gửi email mời phỏng vấn tới ${params.toEmail}: ${err?.message || err}`);
    }
  }

  async sendInterviewReminderEmail(params: {
    toEmail: string;
    candidateName: string;
    jobTitle: string;
    companyName?: string;
    interviewDate: string;
    interviewTime: string;
    interviewType: string;
    meetLink?: string;
    interviewerName?: string;
  }) {
    if (!params.toEmail) {
      this.logger.warn('[Interview Reminder Email] Không có email ứng viên, bỏ qua gửi mail.');
      return;
    }

    const template = await this.getTemplateByType(
      EmailTemplateType.INTERVIEW_REMINDER,
    );

    const companyName = params.companyName || 'TalentCore';
    const interviewerName = params.interviewerName || 'Hội đồng phỏng vấn';
    const actionUrl = `${this.candidateUrl}/user/applications?tab=interviews`;

    const placeholders: Record<string, string> = {
      candidateName: params.candidateName,
      jobTitle: params.jobTitle,
      companyName,
      interviewDate: params.interviewDate,
      interviewTime: params.interviewTime,
      interviewType: params.interviewType,
      meetLink: params.meetLink || '',
      interviewerName,
      actionUrl,
    };

    const renderedSubject = this.replacePlaceholders(template.subject, placeholders);
    const renderedBody = this.replacePlaceholders(template.body, placeholders);

    const infoList: Array<{ label: string; value: string }> = [
      { label: 'Vị trí ứng tuyển', value: params.jobTitle },
      { label: 'Thời gian', value: `${params.interviewTime} (Hôm nay ${params.interviewDate})` },
      { label: 'Hình thức', value: params.interviewType },
    ];
    if (params.meetLink) {
      infoList.push({
        label: params.interviewType.toLowerCase().includes('online') ? 'Link phỏng vấn trực tuyến' : 'Địa điểm phỏng vấn',
        value: params.meetLink,
      });
    }
    if (interviewerName) {
      infoList.push({ label: 'Người phỏng vấn', value: interviewerName });
    }

    const renderedHtml = this.generateGeneralHtmlEmail({
      title: renderedSubject,
      bodyText: renderedBody,
      badgeText: 'Nhắc lịch phỏng vấn (1 giờ tới)',
      badgeColor: '#ea580c',
      infoList,
      actionText: 'Vào phòng phỏng vấn / Chi tiết',
      actionUrl: params.meetLink && params.meetLink.startsWith('http') ? params.meetLink : actionUrl,
    });

    try {
      await this.sendEmail(params.toEmail, renderedSubject, renderedHtml, renderedBody);
      this.logger.log(`[Interview Reminder Email] Đã gửi email nhắc lịch 1h tới ${params.toEmail}`);
    } catch (err: any) {
      this.logger.error(`[Interview Reminder Email] Lỗi gửi email nhắc lịch 1h tới ${params.toEmail}: ${err?.message || err}`);
    }
  }

  /**
   * Gửi email khi HR từ chối hồ sơ ứng viên (hoặc duyệt hủy lịch)
   */
  async sendRejectionEmail(params: {
    toEmail: string;
    candidateName: string;
    jobTitle: string;
    companyName?: string;
    managerName?: string;
    reason?: string;
  }) {
    if (!params.toEmail) {
      this.logger.warn('[Rejection Email] Không có email ứng viên, bỏ qua gửi mail.');
      return;
    }

    const template = await this.getTemplateByType(EmailTemplateType.REJECTION);

    const companyName = params.companyName || 'TalentCore';
    const managerName = params.managerName || 'Ban Tuyển dụng TalentCore';

    const placeholders: Record<string, string> = {
      candidateName: params.candidateName,
      jobTitle: params.jobTitle,
      companyName,
      managerName,
      reason: params.reason || '',
    };

    const renderedSubject = this.replacePlaceholders(template.subject, placeholders);
    const renderedBody = this.replacePlaceholders(template.body, placeholders);

    const renderedHtml = this.generateGeneralHtmlEmail({
      title: renderedSubject,
      bodyText: renderedBody,
      badgeText: 'Kết quả ứng tuyển',
      badgeColor: '#475569',
      actionText: 'Xem thêm các cơ hội khác',
      actionUrl: `${this.candidateUrl}/jobs`,
    });

    try {
      await this.sendEmail(params.toEmail, renderedSubject, renderedHtml, renderedBody);
      this.logger.log(`[Rejection Email] Đã gửi email từ chối ứng viên tới ${params.toEmail}`);
    } catch (err: any) {
      this.logger.error(`[Rejection Email] Lỗi gửi email từ chối tới ${params.toEmail}: ${err?.message || err}`);
    }
  }

  /**
   * Gửi email xác thực địa chỉ email khi ứng viên đăng ký tài khoản mới
   */
  async sendEmailVerificationEmail(params: {
    toEmail: string;
    candidateName?: string;
    verifyToken: string;
  }) {
    if (!params.toEmail) {
      this.logger.warn('[Email Verification] Không có email người nhận, bỏ qua gửi mail.');
      return;
    }

    const template = await this.getTemplateByType(
      EmailTemplateType.EMAIL_VERIFICATION,
    );

    const name = params.candidateName || 'Bạn';
    const actionUrl = `${this.candidateUrl}/verify-email?token=${encodeURIComponent(params.verifyToken)}`;
    const placeholders: Record<string, string> = {
      candidateName: name,
      email: params.toEmail,
      actionUrl,
      expireMinutes: '30',
    };

    const subject = this.replacePlaceholders(template.subject, placeholders);
    const bodyText = this.replacePlaceholders(template.body, placeholders);

    const infoList: Array<{ label: string; value: string }> = [
      { label: 'Email đăng ký', value: params.toEmail },
      { label: 'Thời hạn liên kết', value: '30 phút' },
    ];

    const renderedHtml = this.generateGeneralHtmlEmail({
      title: subject,
      bodyText,
      badgeText: 'Xác thực tài khoản',
      badgeColor: '#2563eb',
      infoList,
      actionText: 'Xác thực email ngay',
      actionUrl,
    });

    try {
      await this.sendEmail(params.toEmail, subject, renderedHtml, bodyText);
      this.logger.log(`[Email Verification] Đã gửi email xác thực thành công tới ${params.toEmail}`);
    } catch (err: any) {
      this.logger.error(`[Email Verification] Lỗi gửi email xác thực tới ${params.toEmail}: ${err?.message || err}`);
      throw err;
    }
  }

  /**
   * Gửi email khôi phục / đặt lại mật khẩu cho ứng viên qua AWS SES (Xác thực bằng liên kết)
   */
  async sendForgotPasswordEmail(params: {
    toEmail: string;
    candidateName?: string;
    resetToken: string;
  }) {
    if (!params.toEmail) {
      this.logger.warn('[Forgot Password Email] Không có email người nhận, bỏ qua gửi mail.');
      return;
    }

    const template = await this.getTemplateByType(
      EmailTemplateType.FORGOT_PASSWORD_LINK,
    );

    const name = params.candidateName || 'Quý ứng viên';
    const actionUrl = `${this.candidateUrl}/reset-password?token=${encodeURIComponent(params.resetToken)}`;
    const placeholders: Record<string, string> = {
      candidateName: name,
      email: params.toEmail,
      actionUrl,
      expireMinutes: '15',
    };

    const subject = this.replacePlaceholders(template.subject, placeholders);
    const bodyText = this.replacePlaceholders(template.body, placeholders);

    const infoList: Array<{ label: string; value: string }> = [
      { label: 'Tài khoản yêu cầu', value: params.toEmail },
      { label: 'Thời hạn liên kết', value: '15 phút' },
    ];

    const renderedHtml = this.generateGeneralHtmlEmail({
      title: subject,
      bodyText,
      badgeText: 'Khôi phục mật khẩu',
      badgeColor: '#2563eb',
      infoList,
      actionText: 'Đặt lại mật khẩu',
      actionUrl,
    });

    try {
      await this.sendEmail(params.toEmail, subject, renderedHtml, bodyText);
      this.logger.log(`[Forgot Password Email] Đã gửi email đặt lại mật khẩu thành công tới ${params.toEmail}`);
    } catch (err: any) {
      this.logger.error(`[Forgot Password Email] Lỗi gửi email đặt lại mật khẩu tới ${params.toEmail}: ${err?.message || err}`);
      throw err;
    }
  }

  /**
   * Gửi email mã OTP xác thực đặt lại mật khẩu cho ứng viên trên thiết bị di động
   */
  async sendForgotPasswordOtpEmail(params: {
    toEmail: string;
    candidateName?: string;
    otp: string;
  }) {
    if (!params.toEmail) {
      this.logger.warn('[Forgot Password OTP Email] Không có email người nhận, bỏ qua gửi mail.');
      return;
    }

    const template = await this.getTemplateByType(
      EmailTemplateType.FORGOT_PASSWORD_OTP,
    );

    const name = params.candidateName || 'Quý ứng viên';
    const placeholders: Record<string, string> = {
      candidateName: name,
      email: params.toEmail,
      otp: params.otp,
      expireMinutes: '10',
    };

    const subject = this.replacePlaceholders(template.subject, placeholders);
    const renderedTemplateBody = this.replacePlaceholders(
      template.body,
      placeholders,
    );

    const otpBoxHtml = `
      <div style="text-align: center; margin: 22px 0;">
        <span style="display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #7c3aed; background-color: #f5f3ff; border: 2px dashed #7c3aed; padding: 12px 28px; border-radius: 12px;">
          ${params.otp}
        </span>
      </div>
    `.trim();

    const isHtmlBody = /<\/?(div|table|tr|td|h[1-6]|ul|ol|li|p)[^>]*>/i.test(
      renderedTemplateBody,
    );
    const bodyParagraphs = isHtmlBody
      ? renderedTemplateBody
      : renderedTemplateBody
          .split('\n')
          .map((line) => line.trim())
          .filter((line) => line.length > 0)
          .map(
            (line) =>
              `<p style="margin: 0 0 12px 0; line-height: 1.65; color: #334155; font-size: 15px;">${line}</p>`,
          )
          .join('');

    const bodyContent = `${bodyParagraphs}\n${otpBoxHtml}`;

    const infoList: Array<{ label: string; value: string }> = [
      { label: 'Tài khoản yêu cầu', value: params.toEmail },
      { label: 'Thời hạn mã OTP', value: '10 phút' },
    ];

    const renderedHtml = this.generateGeneralHtmlEmail({
      title: subject,
      bodyText: bodyContent,
      badgeText: 'Mã xác thực OTP',
      badgeColor: '#7c3aed',
      infoList,
    });

    const plainText = renderedTemplateBody;

    try {
      await this.sendEmail(params.toEmail, subject, renderedHtml, plainText);
      this.logger.log(`[Forgot Password OTP Email] Đã gửi mã OTP đặt lại mật khẩu thành công tới ${params.toEmail}`);
    } catch (err: any) {
      this.logger.error(`[Forgot Password OTP Email] Lỗi gửi mã OTP tới ${params.toEmail}: ${err?.message || err}`);
      throw err;
    }
  }

  /**
   * Gửi email khi HR gửi Offer Letter cho ứng viên.
   * LẤY NGUYÊN VẸN TEMPLATE HTML TỪ MÀN HÌNH TẠO OFFER (offerLetterHtml) VÀ EMAIL SUBJECT.
   * ĐẢM BẢO HIỂN THỊ CHUẨN ĐẸP 100% TRÊN GMAIL, KHÔNG BỊ TRÀN HAY VỠ BẢNG.
   */
  async sendOfferEmail(params: {
    toEmail: string;
    candidateName: string;
    jobTitle: string;
    companyName?: string;
    customSubject?: string;
    customLetterHtml?: string;
    salary?: string;
    startDate?: string;
    expirationDate?: string;
    workLocation?: string;
    contractType?: string;
    benefits?: string[];
  }) {
    if (!params.toEmail) {
      this.logger.warn('[Offer Email] Không có email ứng viên, bỏ qua gửi mail.');
      return;
    }

    const template = await this.getTemplateByType(
      EmailTemplateType.OFFER_LETTER,
    );

    const actionUrl = `${this.candidateUrl}/user/applications?tab=offers`;
    const companyName = params.companyName || 'TalentCore';
    const placeholders: Record<string, string> = {
      candidateName: params.candidateName,
      jobTitle: params.jobTitle,
      companyName,
      salary: params.salary || '',
      startDate: params.startDate || '',
      expirationDate: params.expirationDate || '',
      workLocation: params.workLocation || '',
      contractType: params.contractType || '',
      actionUrl,
    };

    const subject = this.replacePlaceholders(
      params.customSubject?.trim() || template.subject,
      placeholders,
    );

    let bodyContent = this.replacePlaceholders(
      params.customLetterHtml?.trim() || template.body,
      placeholders,
    );

    const smsNoticeHtml = `
      <div style="background-color: #f0fdf4; border: 1.5px dashed #86efac; border-radius: 14px; padding: 16px 20px; margin: 24px 0;">
        <p style="margin: 0; font-size: 13px; color: #166534; line-height: 20px;">
          <strong>Lưu ý bảo mật:</strong> Để đảm bảo tính xác thực, mã OTP xác nhận nhận việc sẽ được gửi trực tiếp đến số điện thoại di động của bạn qua tin nhắn SMS khi bạn thao tác trên hệ thống.
        </p>
      </div>
    `;
    bodyContent = `${bodyContent}\n${smsNoticeHtml}`;

    const renderedHtml = this.generateGeneralHtmlEmail({
      title: subject,
      bodyText: bodyContent,
      actionText: 'Xem & Phản hồi Thư mời nhận việc',
      actionUrl,
    });

    try {
      await this.sendEmail(params.toEmail, subject, renderedHtml);
      this.logger.log(`[Offer Email] Đã gửi email Offer Letter thành công tới ${params.toEmail}`);
    } catch (err: any) {
      this.logger.error(`[Offer Email] Lỗi gửi email Offer Letter tới ${params.toEmail}: ${err?.message || err}`);
    }
  }

  /**
   * Gửi email mời tái ứng tuyển (Candidate Rediscovery / Re-engagement)
   */
  async sendReEngagementInvitationEmail(params: {
    toEmail: string;
    candidateName: string;
    jobTitle: string;
    departmentName?: string;
    salaryRange?: string;
    customNote?: string;
    expiresAtDate?: string;
    invitationUrl?: string;
  }) {
    if (!params.toEmail) {
      this.logger.warn('[Re-engagement Email] Không có email ứng viên, bỏ qua gửi mail.');
      return;
    }

    const template = await this.getTemplateByType(
      EmailTemplateType.RE_ENGAGEMENT_INVITATION,
    );

    const actionUrl = params.invitationUrl || `${this.candidateUrl}/user/applications`;
    const placeholders: Record<string, string> = {
      candidateName: params.candidateName,
      jobTitle: params.jobTitle,
      departmentName: params.departmentName || '',
      salaryRange: params.salaryRange || '',
      customNote: params.customNote?.trim() || '',
      expiresAtDate: params.expiresAtDate || '',
      invitationUrl: actionUrl,
    };

    const subject = this.replacePlaceholders(template.subject, placeholders);
    const renderedTemplateBody = this.replacePlaceholders(
      template.body,
      placeholders,
    );

    const infoList: Array<{ label: string; value: string }> = [
      { label: 'Vị trí công việc', value: params.jobTitle },
    ];
    if (params.departmentName) {
      infoList.push({ label: 'Phòng ban', value: params.departmentName });
    }
    if (params.salaryRange) {
      infoList.push({ label: 'Mức lương dự kiến', value: params.salaryRange });
    }
    if (params.expiresAtDate) {
      infoList.push({ label: 'Hạn phản hồi lời mời', value: params.expiresAtDate });
    }

    const templateUsedCustomNote = /{{\s*customNote\s*}}/i.test(template.body);
    let bodyContent = renderedTemplateBody;

    if (params.customNote?.trim() && !templateUsedCustomNote) {
      const isHtmlBody = /<\/?(div|table|tr|td|h[1-6]|ul|ol|li|p)[^>]*>/i.test(
        renderedTemplateBody,
      );
      const baseHtml = isHtmlBody
        ? renderedTemplateBody
        : renderedTemplateBody
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line.length > 0)
            .map(
              (line) =>
                `<p style="margin: 0 0 12px 0; line-height: 1.65; color: #334155; font-size: 15px;">${line}</p>`,
            )
            .join('');

      bodyContent = `${baseHtml}
        <div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 14px 18px; margin: 18px 0; border-radius: 8px;">
          <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 700; color: #166534; text-transform: uppercase;">Lời nhắn từ Đội ngũ Tuyển dụng:</p>
          <p style="margin: 0; font-size: 14px; color: #14532d; line-height: 22px; font-style: italic;">"${params.customNote.trim()}"</p>
        </div>
      `;
    }

    const renderedHtml = this.generateGeneralHtmlEmail({
      title: subject,
      bodyText: bodyContent,
      badgeText: 'Thư mời ứng tuyển đặc biệt',
      badgeColor: '#7c3aed',
      infoList,
      actionText: 'Xem chi tiết & Xác nhận tham gia',
      actionUrl,
    });

    try {
      await this.sendEmail(params.toEmail, subject, renderedHtml, renderedTemplateBody);
      this.logger.log(`[Re-engagement Email] Đã gửi email mời tái ứng tuyển thành công tới ${params.toEmail}`);
    } catch (err: any) {
      this.logger.error(`[Re-engagement Email] Lỗi gửi email mời tái ứng tuyển tới ${params.toEmail}: ${err?.message || err}`);
    }
  }
}
