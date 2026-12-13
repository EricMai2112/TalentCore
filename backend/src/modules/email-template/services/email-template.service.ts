import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import {
  EmailTemplate,
  EmailTemplateDocument,
  EmailTemplateType,
} from '../schemas/email-template.schema';
import {
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
} from '../dtos/email-template.dto';
import {
  DEFAULT_SYSTEM_EMAIL_TEMPLATES,
  DEFAULT_SYSTEM_EMAIL_TEMPLATE_MAP,
  SYSTEM_EMAIL_TEMPLATE_ORDER,
} from '../constants/default-email-templates';

@Injectable()
export class EmailTemplateService implements OnModuleInit {
  private readonly logger = new Logger(EmailTemplateService.name);

  constructor(
    @InjectModel(EmailTemplate.name)
    private emailTemplateModel: Model<EmailTemplateDocument>,
  ) {}

  async onModuleInit() {
    try {
      await this.ensureSystemTemplates();
    } catch (error: any) {
      this.logger.error(
        `Lỗi đồng bộ 8 mẫu email hệ thống khi khởi động: ${error?.message || error}`,
      );
    }
  }

  /**
   * Đảm bảo DB luôn có đúng 8 mẫu email hệ thống chuẩn (1 mẫu duy nhất cho mỗi loại),
   * đồng thời dọn bỏ các mẫu CUSTOM / trùng lặp cũ không còn chức năng gửi tương ứng.
   */
  async ensureSystemTemplates(): Promise<void> {
    const validTypes = new Set<string>(SYSTEM_EMAIL_TEMPLATE_ORDER);
    const allDocs = await this.emailTemplateModel
      .find()
      .sort({ updatedAt: -1 })
      .exec();

    const keptByType = new Map<string, EmailTemplateDocument>();
    const idsToDelete: any[] = [];

    for (const doc of allDocs) {
      const docType = doc.type as string;
      if (!validTypes.has(docType)) {
        idsToDelete.push(doc._id);
        continue;
      }

      if (keptByType.has(docType)) {
        // Giữ bản cập nhật mới nhất, xóa bản trùng lặp
        idsToDelete.push(doc._id);
      } else {
        keptByType.set(docType, doc);
      }
    }

    if (idsToDelete.length > 0) {
      await this.emailTemplateModel
        .deleteMany({ _id: { $in: idsToDelete } })
        .exec();
      this.logger.log(
        `Đã dọn bỏ ${idsToDelete.length} email template cũ/trùng lặp không thuộc 8 loại hệ thống.`,
      );
    }

    for (const defaultTpl of DEFAULT_SYSTEM_EMAIL_TEMPLATES) {
      if (!keptByType.has(defaultTpl.type)) {
        await this.emailTemplateModel.create({
          name: defaultTpl.name,
          type: defaultTpl.type,
          subject: defaultTpl.subject,
          body: defaultTpl.body,
          placeholders: defaultTpl.placeholders,
        });
      }
    }
  }

  async create(
    _createEmailTemplateDto: CreateEmailTemplateDto,
  ): Promise<EmailTemplateDocument> {
    throw new BadRequestException(
      'Hệ thống chỉ hỗ trợ cố định 8 mẫu email tương ứng với các chức năng gửi mail hiện có. Vui lòng chỉnh sửa trực tiếp các mẫu sẵn có.',
    );
  }

  async findAll(): Promise<EmailTemplateDocument[]> {
    await this.ensureSystemTemplates();
    const templates = await this.emailTemplateModel.find().exec();
    const orderIndex = new Map<string, number>(
      SYSTEM_EMAIL_TEMPLATE_ORDER.map((type, idx) => [type, idx]),
    );
    return templates.sort(
      (a, b) =>
        (orderIndex.get(a.type) ?? 999) - (orderIndex.get(b.type) ?? 999),
    );
  }

  async findById(id: string): Promise<EmailTemplateDocument> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Id "${id}" không hợp lệ`);
    }

    const template = await this.emailTemplateModel.findById(id).exec();
    if (!template) {
      throw new NotFoundException(
        `Email template với id "${id}" không tồn tại`,
      );
    }

    return template;
  }

  async update(
    id: string,
    updateEmailTemplateDto: UpdateEmailTemplateDto,
  ): Promise<EmailTemplateDocument> {
    const template = await this.findById(id);

    const { name, subject, body, placeholders } = updateEmailTemplateDto;

    if (name && name !== template.name) {
      const duplicate = await this.emailTemplateModel
        .findOne({ name, _id: { $ne: id } })
        .exec();

      if (duplicate) {
        throw new BadRequestException(
          `Email template với tên "${name}" đã tồn tại`,
        );
      }
      template.name = name;
    }

    // Không cho phép thay đổi `type` của mẫu email hệ thống
    if (subject !== undefined) template.subject = subject;
    if (body !== undefined) template.body = body;
    if (placeholders !== undefined) template.placeholders = placeholders;

    return template.save();
  }

  async resetToDefault(id: string): Promise<EmailTemplateDocument> {
    const template = await this.findById(id);
    const defaultTpl =
      DEFAULT_SYSTEM_EMAIL_TEMPLATE_MAP[template.type as EmailTemplateType];

    if (!defaultTpl) {
      throw new BadRequestException(
        `Không tìm thấy cấu hình mặc định cho loại email "${template.type}"`,
      );
    }

    template.name = defaultTpl.name;
    template.subject = defaultTpl.subject;
    template.body = defaultTpl.body;
    template.placeholders = [...defaultTpl.placeholders];

    return template.save();
  }

  async delete(_id: string): Promise<void> {
    throw new BadRequestException(
      'Không thể xóa mẫu email hệ thống. Bạn chỉ có thể chỉnh sửa nội dung hoặc khôi phục mặc định.',
    );
  }
}
