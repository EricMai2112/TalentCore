import { BadRequestException, Injectable, Logger, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { JobDescription, JobDescriptionDocument, JobStatus } from '../schemas/job-description.schema';
import { JobDescriptionDraft, JobDescriptionDraftDocument } from '../schemas/job-description-draft.schema';
import { CreateJobDescriptionDto, UpdateJobDescriptionDto } from '../dtos/job-description.dto';
import { SuggestCriteriaWeightsDto } from '../dtos/suggest-criteria-weights.dto';
import { GenerateJdContentDto } from '../dtos/generate-jd-content.dto';
import { SaveJobDraftDto } from '../dtos/save-job-draft.dto';
import { EventsGateway } from '../gateways/events.gateway';
import { NotificationsService } from '../../notifications/services/notifications.service';

@Injectable()
export class JobDescriptionService {
  private readonly logger = new Logger(JobDescriptionService.name);
  private ai: GoogleGenAI | null = null;

  constructor(
    @InjectModel(JobDescription.name)
    private readonly jobDescriptionModel: Model<JobDescriptionDocument>,
    @InjectModel(JobDescriptionDraft.name)
    private readonly jobDraftModel: Model<JobDescriptionDraftDocument>,
    private readonly eventsGateway: EventsGateway,
    private readonly notificationsService: NotificationsService,
  ) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
    }
  }

  private parseAiJsonResponse(rawContent: string): any {
    let rawText = (rawContent || '').trim();
    if (rawText.startsWith('```json')) {
      rawText = rawText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (rawText.startsWith('```')) {
      rawText = rawText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const firstBrace = rawText.indexOf('{');
    const lastBrace = rawText.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      rawText = rawText.slice(firstBrace, lastBrace + 1);
    }

    const trimmed = rawText.trim();
    try {
      return JSON.parse(trimmed);
    } catch {
      // Sanitize unescaped control characters (literal newlines/tabs) inside JSON string values
      let inString = false;
      let escaped = false;
      let sanitized = '';
      for (let i = 0; i < trimmed.length; i++) {
        const ch = trimmed[i];
        if (escaped) {
          sanitized += ch;
          escaped = false;
          continue;
        }
        if (ch === '\\') {
          sanitized += ch;
          escaped = true;
          continue;
        }
        if (ch === '"') {
          inString = !inString;
          sanitized += ch;
          continue;
        }
        if (inString) {
          if (ch === '\n') {
            sanitized += '\\n';
            continue;
          }
          if (ch === '\r') {
            continue;
          }
          if (ch === '\t') {
            sanitized += '\\t';
            continue;
          }
        }
        sanitized += ch;
      }
      return JSON.parse(sanitized);
    }
  }

  private async requestOpenRouterModel<T>(params: {
    apiKey: string;
    model: string;
    systemInstruction: string;
    userContent: string;
    temperature?: number;
    maxTokens?: number;
    useResponseFormat: boolean;
  }): Promise<T> {
    const payload: Record<string, any> = {
      model: params.model,
      messages: [
        { role: 'system', content: params.systemInstruction },
        { role: 'user', content: params.userContent },
      ],
      temperature: params.temperature ?? 0.2,
      max_tokens: params.maxTokens ?? 2048,
    };

    if (params.useResponseFormat) {
      payload.response_format = { type: 'json_object' };
    }

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenRouter error ${res.status} (${params.model}): ${errText}`);
    }

    const data = await res.json();
    const rawContent = data.choices?.[0]?.message?.content || '';
    if (!rawContent || !rawContent.trim()) {
      throw new Error(`OpenRouter (${params.model}) trả về nội dung rỗng`);
    }

    const parsed = this.parseAiJsonResponse(rawContent);
    this.logger.log(`Gọi AI JD thành công qua OpenRouter (${params.model})`);
    return parsed as T;
  }

  private async callOpenRouterJson<T>(params: {
    systemInstruction: string;
    userContent: string;
    temperature?: number;
    maxTokens?: number;
  }): Promise<T | null> {
    const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!openRouterKey) {
      return null;
    }

    const jdModel = process.env.OPENROUTER_JD_MODEL?.trim();
    const cvModel = process.env.OPENROUTER_CV_MODEL?.trim();
    const candidateModels = Array.from(
      new Set([jdModel, cvModel, 'anthropic/claude-3.5-haiku'].filter(Boolean) as string[]),
    );

    let lastError: any = null;

    for (const model of candidateModels) {
      try {
        return await this.requestOpenRouterModel<T>({
          apiKey: openRouterKey,
          model,
          systemInstruction: params.systemInstruction,
          userContent: params.userContent,
          temperature: params.temperature,
          maxTokens: params.maxTokens,
          useResponseFormat: true,
        });
      } catch (err: any) {
        const msg = String(err?.message || err);
        // Nếu model không hỗ trợ response_format (HTTP 400), thử lại không có response_format
        if (msg.includes('OpenRouter error 400')) {
          try {
            return await this.requestOpenRouterModel<T>({
              apiKey: openRouterKey,
              model,
              systemInstruction: params.systemInstruction,
              userContent: params.userContent,
              temperature: params.temperature,
              maxTokens: params.maxTokens,
              useResponseFormat: false,
            });
          } catch (retryErr: any) {
            this.logger.warn(
              `OpenRouter (${model}) thất bại sau retry: ${retryErr?.message || retryErr}`,
            );
            lastError = retryErr;
            continue;
          }
        }

        this.logger.warn(`OpenRouter (${model}) thất bại: ${msg}`);
        lastError = err;
      }
    }

    if (lastError) {
      throw lastError;
    }
    return null;
  }

  private validateCriteriaWeights(criteria?: any[]): void {
    if (criteria && criteria.length > 0) {
      const totalWeight = criteria.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);
      if (Math.abs(totalWeight - 100) > 0.01) {
        throw new BadRequestException(
          `Tổng trọng số các tiêu chí phải bằng đúng 100% (Hiện tại: ${totalWeight}%)`,
        );
      }
    }
  }

  async suggestCriteriaWeightsWithAi(dto: SuggestCriteriaWeightsDto): Promise<{
    suggestedWeights: { index: number; name: string; weight: number }[];
    reasoning: string;
  }> {
    if (!dto.criteria || dto.criteria.length === 0) {
      throw new BadRequestException('Danh sách tiêu chí không được để trống');
    }

    const systemInstruction = `
      Bạn là Chuyên gia AI Tư vấn Tuyển dụng & Matching cao cấp cho hệ thống TalentCore ATS.
      Nhiệm vụ của bạn là phân tích Vị trí công việc, Cấp độ kinh nghiệm, Phòng ban và danh sách các tiêu chí kỹ năng/yêu cầu để tính toán trọng số % tối ưu cho từng tiêu chí.
      
      Quy tắc phân bổ trọng số (BẮT BUỘC):
      1. Tổng trọng số của TẤT CẢ tiêu chí phải bằng ĐÚNG 100%.
      2. Các tiêu chí MANDATORY (🔴 Bắt buộc) PHẢI có trọng số CAO HƠN các tiêu chí PREFERRED (🔵 Ưu tiên).
      3. Tránh để 1 tiêu chí quá 50% trừ khi danh sách chỉ có 1-2 tiêu chí.
      4. Trả về đúng chỉ số index của tiêu chí tương ứng trong mảng đầu vào.
      5. Đưa ra câu giải thích lý do phân bổ (reasoning) ngắn gọn, chuyên nghiệp bằng tiếng Việt (khoảng 2-3 câu).
    `;

    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        reasoning: { type: Type.STRING, description: 'Lời giải thích lý do phân bổ trọng số' },
        suggestedWeights: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              index: { type: Type.NUMBER, description: 'Chỉ số index của tiêu chí' },
              name: { type: Type.STRING, description: 'Tên tiêu chí' },
              weight: { type: Type.NUMBER, description: 'Trọng số phần trăm (số nguyên)' },
            },
            required: ['index', 'name', 'weight'],
          },
        },
      },
      required: ['reasoning', 'suggestedWeights'],
    };

    const criteriaListText = dto.criteria
      .map((c, i) => `[Index ${i}] Tên: "${c.name}", LoaiYeuCau: "${c.requirementType}"`)
      .join('\n');

    const promptText = `
      Vị trí tuyển dụng: ${dto.positionTitle || 'Chưa xác định'}
      Cấp độ kinh nghiệm: ${dto.experienceLevel || 'Chưa xác định'}
      Phòng ban: ${dto.departmentName || 'Chưa xác định'}

      Danh sách tiêu chí cần phân bổ trọng số %:
      ${criteriaListText}

      Hãy phân tích ngữ cảnh công việc và trả về kết quả JSON theo schema.
    `;

    const jsonTemplate = `
[YÊU CẦU ĐỊNH DẠNG ĐẦU RA]
Bắt buộc chỉ trả về duy nhất một đối tượng JSON thuần túy (không markdown, không bọc \`\`\`json) theo đúng cấu trúc sau:
{
  "reasoning": "Lời giải thích lý do phân bổ trọng số bằng tiếng Việt (2-3 câu)",
  "suggestedWeights": [
    { "index": 0, "name": "Tên tiêu chí", "weight": 40 }
  ]
}
`;

    try {
      let parsed: any = null;

      try {
        parsed = await this.callOpenRouterJson({
          systemInstruction,
          userContent: `${promptText}\n\n${jsonTemplate}`,
          temperature: 0.2,
          maxTokens: 2048,
        });
      } catch (openRouterErr: any) {
        this.logger.warn(
          `Lỗi gọi OpenRouter suggest weights: ${openRouterErr?.message || openRouterErr}`,
        );
        if (!this.ai) {
          throw openRouterErr;
        }
      }

      if (!parsed && this.ai) {
        const response = await this.ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema,
            temperature: 0.2,
            maxOutputTokens: 2048,
          },
        });
        parsed = this.parseAiJsonResponse(response.text || '');
      }

      if (!parsed || !Array.isArray(parsed.suggestedWeights)) {
        throw new Error('AI không trả về dữ liệu suggestedWeights hợp lệ');
      }

      if (parsed.suggestedWeights && parsed.suggestedWeights.length > 0) {
        const sum = parsed.suggestedWeights.reduce((a: number, b: any) => a + (Number(b.weight) || 0), 0);
        if (sum > 0 && Math.abs(sum - 100) > 0.01) {
          const factor = 100 / sum;
          let runningSum = 0;
          parsed.suggestedWeights.forEach((item: any, idx: number) => {
            if (idx === parsed.suggestedWeights.length - 1) {
              item.weight = 100 - runningSum;
            } else {
              item.weight = Math.round(item.weight * factor);
              runningSum += item.weight;
            }
          });
        }
      }

      return parsed;
    } catch (err: any) {
      this.logger.error(`Lỗi AI suggest weights: ${err?.message || err}`);
      throw new InternalServerErrorException('Có lỗi xảy ra khi gọi AI gợi ý trọng số. Vui lòng thử lại!');
    }
  }

  async generateJdContentWithAi(dto: GenerateJdContentDto): Promise<{
    description: string;
    requirements: string;
    benefits: string;
  }> {
    if (!dto.title || !dto.title.trim()) {
      throw new BadRequestException('Tiêu đề công việc không được để trống');
    }

    const systemInstruction = `
      Bạn là Chuyên gia Soạn thảo JD & Tuyển dụng Nhân sự Cao cấp tại TalentCore ATS.
      Nhiệm vụ của bạn là phân tích chi tiết vị trí công việc, kinh nghiệm, kỹ năng và tiêu chí để tự động sinh ra nội dung JD hoàn chỉnh gồm 3 phần:
      1. description (Mô tả công việc): Trách nhiệm daily, dự án, quy trình làm việc.
      2. requirements (Yêu cầu ứng viên): Yêu cầu kỹ năng chuyên môn, năm kinh nghiệm, bằng cấp, soft skills.
      3. benefits (Quyền lợi đãi ngộ): Chế độ lương thưởng, bảo hiểm, máy tính/thiết bị, du lịch, cơ hội thăng tiến.

      QUY TẮC BẮT BUỘC VỀ ĐỊNH DẠNG (STRICT FORMATTING RULES):
      - Trình bày trực diện, cô đọng bằng tiếng Việt chuyên nghiệp.
      - TUYỆT ĐỐI BẮT BUỘC ĐI THẲNG VÀO CÁC GẠCH ĐẦU DÒNG NỘI DUNG CHÍNH (bullet points: "• "). KHÔNG ĐƯỢC VIẾT CÂU MỞ ĐẦU HOẶC ĐOẠN GIỚI THIỆU THỪA THÃI (ví dụ: KHÔNG viết "Hiện tại phòng ban... đang tìm kiếm vị trí..."). Bắt đầu ngay dòng đầu tiên bằng gạch đầu dòng "• ".
      - TUYỆT ĐỐI KHÔNG SỬ DỤNG CÚ PHÁP IN ĐẬM MARKDOWN (KHÔNG DÙNG dấu "**" như **Backend Developer** hay **Nest.js**). Chỉ trả về văn bản thuần (plain text).
      - Mỗi ý chính nằm trên 1 gạch đầu dòng ("• ") riêng biệt và xuống dòng rõ ràng.
    `;

    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        description: {
          type: Type.STRING,
          description: 'Mô tả chi tiết công việc dạng văn bản thuần gạch đầu dòng "• ", không dùng in đậm **, bắt đầu ngay bằng gạch đầu dòng',
        },
        requirements: {
          type: Type.STRING,
          description: 'Yêu cầu ứng viên dạng văn bản thuần gạch đầu dòng "• ", không dùng in đậm **, bắt đầu ngay bằng gạch đầu dòng',
        },
        benefits: {
          type: Type.STRING,
          description: 'Quyền lợi đãi ngộ dạng văn bản thuần gạch đầu dòng "• ", không dùng in đậm **, bắt đầu ngay bằng gạch đầu dòng',
        },
      },
      required: ['description', 'requirements', 'benefits'],
    };

    const skillsText = dto.skillNames && dto.skillNames.length > 0 ? dto.skillNames.join(', ') : 'Chưa chỉ định';
    const criteriaText = dto.criteria && dto.criteria.length > 0
      ? dto.criteria.map((c) => `- ${c.name} (${c.requirementType === 'MANDATORY' ? 'Bắt buộc' : 'Ưu tiên'} - Trọng số ${c.weight}%)`).join('\n')
      : 'Chưa có tiêu chí cụ thể';

    const promptText = `
      Thông tin cấu hình tuyển dụng ở Bước 1:
      - Tiêu đề công việc: ${dto.title}
      - Vị trí danh mục: ${dto.positionName || 'Chưa chọn'}
      - Phòng ban: ${dto.departmentName || 'Chưa chọn'}
      - Địa điểm: ${dto.location || 'Chưa chọn'}
      - Hình thức: ${dto.employmentType || 'Full-time'}
      - Yêu cầu kinh nghiệm: ${dto.experienceLevel || 'Mid-level'}
      - Mức lương đề xuất: ${dto.minimumSalary && dto.maximumSalary ? `$${dto.minimumSalary} - $${dto.maximumSalary}` : 'Thỏa thuận'}
      - Kỹ năng gợi ý: ${skillsText}
      - Các tiêu chí đánh giá AI trọng số:
      ${criteriaText}

      Hãy tự động soạn thảo 3 phần JD (description, requirements, benefits) đi thẳng vào các gạch đầu dòng "• ", KHÔNG câu giới thiệu mở đầu thừa vặt và KHÔNG dùng ký tự in đậm "**".
    `;

    const jsonTemplate = `
[YÊU CẦU ĐỊNH DẠNG ĐẦU RA]
Bắt buộc chỉ trả về duy nhất một đối tượng JSON thuần túy (không markdown, không bọc \`\`\`json) theo đúng cấu trúc sau:
{
  "description": "• Ý mô tả 1\\n• Ý mô tả 2",
  "requirements": "• Ý yêu cầu 1\\n• Ý yêu cầu 2",
  "benefits": "• Ý quyền lợi 1\\n• Ý quyền lợi 2"
}
`;

    try {
      let parsed: any = null;

      try {
        parsed = await this.callOpenRouterJson({
          systemInstruction,
          userContent: `${promptText}\n\n${jsonTemplate}`,
          temperature: 0.2,
          maxTokens: 2500,
        });
      } catch (openRouterErr: any) {
        this.logger.warn(
          `Lỗi gọi OpenRouter generate JD content: ${openRouterErr?.message || openRouterErr}`,
        );
        if (!this.ai) {
          throw openRouterErr;
        }
      }

      if (!parsed && this.ai) {
        const response = await this.ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema,
            temperature: 0.2,
            maxOutputTokens: 2500,
          },
        });
        parsed = this.parseAiJsonResponse(response.text || '');
      }

      if (!parsed) {
        throw new Error('AI không trả về nội dung JD hợp lệ');
      }

      const cleanText = (val: unknown) => {
        if (!val) return '';
        const str = Array.isArray(val)
          ? val.map((item) => String(item || '').trim()).filter(Boolean).join('\n')
          : String(val);
        return str
          .replace(/\*\*(.*?)\*\*/g, '$1')
          .replace(/\*(.*?)\*/g, '$1')
          .replace(/^\s*[-*]\s+/gm, '• ')
          .replace(/^[\s\S]*?(?=•)/, '') // Strip any intro text before the first bullet point
          .trim();
      };

      return {
        description: cleanText(parsed.description || ''),
        requirements: cleanText(parsed.requirements || ''),
        benefits: cleanText(parsed.benefits || ''),
      };
    } catch (err: any) {
      this.logger.error(`Lỗi AI generate JD content: ${err?.message || err}`);
      throw new InternalServerErrorException('Có lỗi xảy ra khi AI soạn thảo JD. Vui lòng thử lại!');
    }
  }

  private validateSalaries(minimumSalary?: number, maximumSalary?: number): void {
    if (
      minimumSalary !== undefined &&
      maximumSalary !== undefined &&
      minimumSalary > maximumSalary
    ) {
      throw new BadRequestException(
        'Mức lương tối thiểu (minimumSalary) không được lớn hơn mức lương tối đa (maximumSalary).',
      );
    }
  }

  async create(
    createDto: CreateJobDescriptionDto,
    currentUserId?: string,
  ): Promise<JobDescriptionDocument> {
    this.validateCriteriaWeights(createDto.criteria);
    this.validateSalaries(createDto.minimumSalary, createDto.maximumSalary);

    const payload: Record<string, any> = { ...createDto };
    if (!payload.postedById && currentUserId && isValidObjectId(currentUserId)) {
      payload.postedById = new Types.ObjectId(currentUserId);
    }

    const newJob = new this.jobDescriptionModel(payload);
    const saved = await newJob.save();
    const populated = await this.findById(saved._id.toString());
    if (populated.status === JobStatus.JD_CREATED) {
      this.eventsGateway.emitJobPublished(populated);
    }

    // Thông báo cho HR khi JD được tạo (đặc biệt khi chờ duyệt hoặc do Trưởng phòng tạo)
    try {
      const dept = populated.departmentId as any;
      const deptName = typeof dept === 'object' ? dept?.name : '';
      const creator = populated.postedById as any;
      const creatorName = typeof creator === 'object' ? creator?.name : '';
      await this.notificationsService.notifyHrJdCreatedPending(populated, deptName, creatorName);
    } catch (notifErr) {
      console.error('Lỗi khi gửi thông báo JD mới cho HR:', notifErr);
    }

    return populated;
  }

  private async checkAndCompleteExpiredJobs(): Promise<void> {
    const now = new Date();
    await this.jobDescriptionModel.updateMany(
      {
        status: { $in: [JobStatus.JD_CREATED, JobStatus.APPROVED, JobStatus.PENDING] },
        applicationDeadline: { $exists: true, $ne: null, $lt: now },
      },
      { $set: { status: JobStatus.COMPLETED } },
    );
  }

  async findAll(): Promise<JobDescriptionDocument[]> {
    await this.checkAndCompleteExpiredJobs();
    return this.jobDescriptionModel
      .find()
      .populate({
        path: 'departmentId',
        populate: { path: 'managerId', select: 'name email role' },
      })
      .populate('pipelineTemplateId')
      .populate('requiredSkills')
      .populate('criteria.skillId')
      .populate('interviewerId')
      .populate('interviewerIds')
      .populate('postedById', 'name email role')
      .sort({ updatedAt: -1 })
      .exec();
  }

  async findPublicJobs(): Promise<JobDescriptionDocument[]> {
    await this.checkAndCompleteExpiredJobs();
    return this.jobDescriptionModel
      .find({ status: JobStatus.JD_CREATED })
      .populate('departmentId')
      .populate('pipelineTemplateId')
      .populate('requiredSkills')
      .populate('criteria.skillId')
      .populate('interviewerId')
      .populate('interviewerIds')
      .populate('postedById')
      .sort({ updatedAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<JobDescriptionDocument> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Id "${id}" không hợp lệ`);
    }
    const job = await this.jobDescriptionModel
      .findById(id)
      .populate({
        path: 'departmentId',
        populate: { path: 'managerId', select: 'name email role' },
      })
      .populate('pipelineTemplateId')
      .populate('requiredSkills')
      .populate('criteria.skillId')
      .populate('interviewerId')
      .populate('interviewerIds')
      .populate('postedById', 'name email role')
      .exec();
    if (!job) {
      throw new NotFoundException(`Không tìm thấy Job Description với id "${id}"`);
    }
    return job;
  }

  async update(id: string, updateDto: UpdateJobDescriptionDto): Promise<JobDescriptionDocument> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Id "${id}" không hợp lệ`);
    }

    this.validateCriteriaWeights(updateDto.criteria);

    const oldJob = await this.jobDescriptionModel.findById(id).select('status minimumSalary maximumSalary').exec();
    if (!oldJob) {
      throw new NotFoundException(`Không tìm thấy Job Description với id "${id}"`);
    }

    const effectiveMin = updateDto.minimumSalary !== undefined ? updateDto.minimumSalary : (oldJob as any).minimumSalary;
    const effectiveMax = updateDto.maximumSalary !== undefined ? updateDto.maximumSalary : (oldJob as any).maximumSalary;
    this.validateSalaries(effectiveMin, effectiveMax);

    const updatedJob = await this.jobDescriptionModel
      .findByIdAndUpdate(id, { $set: updateDto }, { new: true, runValidators: true })
      .populate({
        path: 'departmentId',
        populate: { path: 'managerId', select: 'name email role' },
      })
      .populate('pipelineTemplateId')
      .populate('requiredSkills')
      .populate('criteria.skillId')
      .populate('interviewerId')
      .populate('interviewerIds')
      .populate('postedById', 'name email role')
      .exec();

    if (!updatedJob) {
      throw new NotFoundException(`Không tìm thấy Job Description với id "${id}"`);
    }

    if (updatedJob.status === JobStatus.JD_CREATED) {
      this.eventsGateway.emitJobPublished(updatedJob);
    } else {
      this.eventsGateway.emitJobUpdated(updatedJob);
    }

    // Gửi thông báo khi HR phê duyệt hoặc từ chối JD
    try {
      if (updatedJob.status === JobStatus.APPROVED && oldJob?.status !== JobStatus.APPROVED) {
        await this.notificationsService.notifyJdApproved(updatedJob);
      } else if (updatedJob.status === JobStatus.REJECTED && oldJob?.status !== JobStatus.REJECTED) {
        await this.notificationsService.notifyJdRejected(updatedJob);
      }
    } catch (notifErr) {
      console.error('Lỗi khi gửi thông báo cập nhật trạng thái JD:', notifErr);
    }

    return updatedJob;
  }

  async delete(id: string): Promise<void> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`Id "${id}" không hợp lệ`);
    }
    await this.findById(id);

    const jobObjId = new Types.ObjectId(id);
    const [applicationsCount, interviewsCount, offersCount] = await Promise.all([
      this.jobDescriptionModel.db.collection('applications').countDocuments({ jobDescriptionId: jobObjId }),
      this.jobDescriptionModel.db.collection('interviews').countDocuments({ jobDescriptionId: jobObjId }),
      this.jobDescriptionModel.db.collection('offers').countDocuments({ jobDescriptionId: jobObjId }),
    ]);

    if (applicationsCount > 0 || interviewsCount > 0 || offersCount > 0) {
      throw new BadRequestException(
        `Không thể xóa tin tuyển dụng đang có dữ liệu liên kết (${applicationsCount} hồ sơ ứng tuyển, ${interviewsCount} lịch phỏng vấn, ${offersCount} thư mời việc). Vui lòng lưu trữ hoặc đóng tin tuyển dụng thay vì xóa.`,
      );
    }

    await this.jobDescriptionModel.findByIdAndDelete(id).exec();
  }

  /**
   * Lưu hoặc ghi đè bản nháp cho một vị trí (Position) kèm Cấp độ kinh nghiệm (Experience Level).
   * Mỗi cấp độ kinh nghiệm của vị trí sẽ có một bản nháp riêng biệt.
   */
  async saveDraft(dto: SaveJobDraftDto, userId: string): Promise<JobDescriptionDraftDocument> {
    if (!isValidObjectId(dto.positionId)) {
      throw new BadRequestException('positionId không hợp lệ');
    }
    if (!isValidObjectId(dto.departmentId)) {
      throw new BadRequestException('departmentId không hợp lệ');
    }
    if (!dto.experienceLevel || !dto.experienceLevel.trim()) {
      throw new BadRequestException('experienceLevel không được để trống');
    }

    if (dto.draftData) {
      const minSal =
        dto.draftData.minimumSalary !== undefined && dto.draftData.minimumSalary !== ''
          ? Number(dto.draftData.minimumSalary)
          : undefined;
      const maxSal =
        dto.draftData.maximumSalary !== undefined && dto.draftData.maximumSalary !== ''
          ? Number(dto.draftData.maximumSalary)
          : undefined;
      if (
        minSal !== undefined &&
        maxSal !== undefined &&
        !isNaN(minSal) &&
        !isNaN(maxSal)
      ) {
        this.validateSalaries(minSal, maxSal);
      }
    }

    const posId = new Types.ObjectId(dto.positionId);
    const deptId = new Types.ObjectId(dto.departmentId);
    const userObjId = new Types.ObjectId(userId);
    const expLevel = dto.experienceLevel.trim();

    const updatedDraft = await this.jobDraftModel
      .findOneAndUpdate(
        { positionId: posId, experienceLevel: expLevel },
        {
          positionId: posId,
          experienceLevel: expLevel,
          departmentId: deptId,
          savedById: userObjId,
          draftData: dto.draftData,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      .exec();

    return updatedDraft;
  }

  /**
   * Lấy bản nháp của một vị trí theo cấp độ kinh nghiệm cụ thể.
   */
  async getDraftByPosition(
    positionId: string,
    experienceLevel?: string,
  ): Promise<JobDescriptionDraftDocument | null> {
    if (!isValidObjectId(positionId)) {
      throw new BadRequestException('positionId không hợp lệ');
    }

    const query: any = { positionId: new Types.ObjectId(positionId) };
    if (experienceLevel && experienceLevel.trim()) {
      query.experienceLevel = experienceLevel.trim();
    }

    return this.jobDraftModel.findOne(query).exec();
  }

  /**
   * Xóa bản nháp của một vị trí (hoặc theo cấp độ kinh nghiệm nếu có).
   */
  async deleteDraft(positionId: string, experienceLevel?: string): Promise<void> {
    if (!isValidObjectId(positionId)) {
      throw new BadRequestException('positionId không hợp lệ');
    }

    const query: any = { positionId: new Types.ObjectId(positionId) };
    if (experienceLevel && experienceLevel.trim()) {
      query.experienceLevel = experienceLevel.trim();
    }

    await this.jobDraftModel.deleteMany(query).exec();
  }
}
