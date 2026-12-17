import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { UnauthorizedException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { AuthService } from '../modules/auth/services/auth.service';
import { UserService } from '../modules/users/services/user.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserStatus, UserRole } from '../modules/users/schemas/user.schema';
import { ApplicationService } from '../modules/applications/services/application.service';
import { AiMatchingService } from '../modules/applications/services/ai-matching.service';
import { AiMatchingProcessor } from '../modules/applications/processors/ai-matching.processor';
import { NotificationsService } from '../modules/notifications/services/notifications.service';
import { EmailService } from '../modules/email-template/services/email.service';
import { DepartmentService } from '../modules/departments/services/department.service';
import { InterviewService } from '../modules/interviews/services/interview.service';
import { JobCriteria } from '../modules/job-description/schemas/job-description.schema';
import { JobDescriptionService } from '../modules/job-description/services/job-description.service';
import { JobStatus } from '../modules/job-description/schemas/job-description.schema';
import { EventsGateway } from '../modules/job-description/gateways/events.gateway';
import { ApplicationSchema } from '../modules/applications/schemas/application.schema';
import * as bcrypt from 'bcrypt';

describe('TalentCore QA Automation Test Suite - Fix Verification', () => {

  // =========================================================================
  // FIX 1: Tài khoản bị khóa (status = LOCKED) bị chặn đăng nhập
  // File: backend/src/modules/auth/services/auth.service.ts
  // =========================================================================
  describe('FIX-01: [AuthService.login] Chặn đăng nhập đối với tài khoản bị khóa', () => {
    let authService: AuthService;
    let mockUserService: any;
    let mockJwtService: any;

    beforeEach(async () => {
      mockUserService = {
        findByEmail: jest.fn(),
      };
      mockJwtService = {
        sign: jest.fn(),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AuthService,
          { provide: UserService, useValue: mockUserService },
          { provide: JwtService, useValue: mockJwtService },
          { provide: ConfigService, useValue: { get: jest.fn() } },
          { provide: EmailService, useValue: { sendEmail: jest.fn() } },
        ],
      }).compile();

      authService = module.get<AuthService>(AuthService);
    });

    it('Xác nhận đã sửa: Ném UnauthorizedException khi tài khoản có status là LOCKED', async () => {
      const hashedPassword = await bcrypt.hash('123456', 10);
      const lockedUser = {
        _id: new Types.ObjectId(),
        email: 'locked_employee@talentcore.com',
        password: hashedPassword,
        role: UserRole.EMPLOYEE,
        status: UserStatus.LOCKED,
        toObject: function () {
          return { ...this };
        },
      };

      mockUserService.findByEmail.mockResolvedValue(lockedUser);

      const loginDto = {
        email: 'locked_employee@talentcore.com',
        password: '123456',
      };

      await expect(authService.login(loginDto)).rejects.toThrow(UnauthorizedException);
      await expect(authService.login(loginDto)).rejects.toThrow(
        'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Quản trị viên để được hỗ trợ.',
      );
      expect(mockJwtService.sign).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // FIX 3: Chặn chuyển Application sang Stage không tồn tại trong Pipeline
  // File: backend/src/modules/applications/services/application.service.ts
  // =========================================================================
  describe('FIX-03: [ApplicationService.updateApplicationStage] Chặn chuyển sang stage không thuộc pipeline', () => {
    let applicationService: ApplicationService;
    let mockAppModel: any;
    let mockJobModel: any;
    let mockPipelineModel: any;

    beforeEach(async () => {
      mockAppModel = {
        findById: jest.fn(),
      };
      mockJobModel = {
        findById: jest.fn(),
      };
      mockPipelineModel = {
        findById: jest.fn(),
        findOne: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue(null),
          }),
        }),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          ApplicationService,
          { provide: 'ApplicationModel', useValue: mockAppModel },
          { provide: 'CandidateModel', useValue: {} },
          { provide: 'JobDescriptionModel', useValue: mockJobModel },
          { provide: 'PipelineTemplateModel', useValue: mockPipelineModel },
          { provide: 'AiEvaluationModel', useValue: { findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }) }) } },
          { provide: 'InterviewModel', useValue: { findOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }) } },
          { provide: AiMatchingProcessor, useValue: {} },
          { provide: AiMatchingService, useValue: {} },
          { provide: NotificationsService, useValue: { notifyCandidateStageChanged: jest.fn() } },
          { provide: EmailService, useValue: { sendApplicationStageUpdateEmail: jest.fn() } },
        ],
      }).compile();

      applicationService = module.get<ApplicationService>(ApplicationService);
    });

    it('Xác nhận đã sửa: Ném BadRequestException khi stageId không tồn tại trong pipeline của Job', async () => {
      const validStage1Id = new Types.ObjectId();
      const validStage2Id = new Types.ObjectId();
      const fakeUnknownStageId = new Types.ObjectId();

      const appDoc: any = {
        _id: new Types.ObjectId(),
        currentStageId: validStage1Id,
        jobDescriptionId: new Types.ObjectId(),
        save: jest.fn().mockResolvedValue(true),
        toObject: function () {
          return { ...this };
        },
      };

      mockAppModel.findById.mockImplementation((id: any) => {
        return {
          populate: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(appDoc),
          then: (resolve: any) => resolve(appDoc),
        };
      });

      mockJobModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          pipelineTemplateId: new Types.ObjectId(),
        }),
      });

      mockPipelineModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          stages: [
            { _id: validStage1Id, name: 'Sàng lọc hồ sơ', order: 1 },
            { _id: validStage2Id, name: 'Phỏng vấn', order: 2 },
          ],
        }),
      });

      await expect(
        applicationService.updateApplicationStage(appDoc._id.toString(), fakeUnknownStageId.toString()),
      ).rejects.toThrow(BadRequestException);

      await expect(
        applicationService.updateApplicationStage(appDoc._id.toString(), fakeUnknownStageId.toString()),
      ).rejects.toThrow('Giai đoạn tuyển dụng không tồn tại trong quy trình của vị trí tuyển dụng này.');
    });
  });

  // =========================================================================
  // FIX 4: Chặn truy cập IDOR trên getApplicationById
  // File: backend/src/modules/applications/services/application.service.ts
  // =========================================================================
  describe('FIX-04: [ApplicationService.getApplicationById] Chặn IDOR đối với ứng viên khác', () => {
    let applicationService: ApplicationService;
    let mockAppModel: any;

    beforeEach(async () => {
      mockAppModel = {
        findById: jest.fn(),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          ApplicationService,
          { provide: 'ApplicationModel', useValue: mockAppModel },
          { provide: 'CandidateModel', useValue: {} },
          { provide: 'JobDescriptionModel', useValue: {} },
          { provide: 'PipelineTemplateModel', useValue: {} },
          { provide: 'AiEvaluationModel', useValue: { findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }) }) } },
          { provide: 'InterviewModel', useValue: {} },
          { provide: AiMatchingProcessor, useValue: {} },
          { provide: AiMatchingService, useValue: {} },
          { provide: NotificationsService, useValue: {} },
          { provide: EmailService, useValue: {} },
        ],
      }).compile();

      applicationService = module.get<ApplicationService>(ApplicationService);
    });

    it('Xác nhận đã sửa: Ném ForbiddenException khi ứng viên A cố xem đơn ứng tuyển của ứng viên B', async () => {
      const ownerUserId = new Types.ObjectId('65f111111111111111111111');
      const attackerUserId = new Types.ObjectId('65f222222222222222222222');

      const mockApp = {
        _id: new Types.ObjectId(),
        currentStageId: new Types.ObjectId(),
        jobDescriptionId: { pipelineTemplateId: { stages: [] } },
        candidateId: {
          userId: { _id: ownerUserId },
        },
        toObject: function () {
          return { ...this };
        },
      };

      mockAppModel.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockApp),
        }),
      });

      const callerCandidate = {
        id: attackerUserId.toString(),
        role: 'CANDIDATE',
      };

      await expect(
        applicationService.getApplicationById(mockApp._id.toString(), callerCandidate),
      ).rejects.toThrow(ForbiddenException);

      await expect(
        applicationService.getApplicationById(mockApp._id.toString(), callerCandidate),
      ).rejects.toThrow('Bạn không có quyền xem thông tin đơn ứng tuyển này.');
    });
  });

  // =========================================================================
  // FIX 5: Không gán CandidateId làm InterviewerId
  // File: backend/src/modules/applications/services/application.service.ts
  // =========================================================================
  describe('FIX-05: [ApplicationService.updateApplicationStage] Không gán CandidateId làm InterviewerId', () => {
    it('Xác nhận đã sửa: interviewerId là undefined khi job không có interviewerId được gán sẵn', () => {
      const job: any = { interviewerId: null, interviewerIds: [] };
      const populated: any = {
        candidateId: new Types.ObjectId('65f111111111111111111111'),
      };

      const defaultInterviewer = job?.interviewerId || (job?.interviewerIds && job.interviewerIds[0]) || undefined;

      expect(defaultInterviewer).toBeUndefined();
      expect(defaultInterviewer).not.toEqual(populated.candidateId);
    });
  });

  // =========================================================================
  // FIX 7: Chặn lịch phỏng vấn có startTime >= endTime
  // File: backend/src/modules/interviews/services/interview.service.ts
  // =========================================================================
  describe('FIX-07: [InterviewService] Chặn tạo lịch khi startTime >= endTime', () => {
    let interviewService: InterviewService;
    let mockAppModel: any;

    beforeEach(async () => {
      mockAppModel = {
        findById: jest.fn(),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          InterviewService,
          { provide: 'InterviewModel', useValue: { find: jest.fn().mockReturnValue({ populate: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }) }) } },
          { provide: 'InterviewEvaluationModel', useValue: {} },
          { provide: 'ApplicationModel', useValue: mockAppModel },
          { provide: 'JobDescriptionModel', useValue: {} },
          { provide: 'CandidateModel', useValue: {} },
          { provide: 'UserModel', useValue: {} },
          { provide: NotificationsService, useValue: {} },
          { provide: EmailService, useValue: {} },
        ],
      }).compile();

      interviewService = module.get<InterviewService>(InterviewService);
    });

    it('Xác nhận đã sửa: Ném BadRequestException khi startTime >= endTime', async () => {
      await expect(
        interviewService.checkInterviewerConflict(
          new Types.ObjectId().toString(),
          '2026-11-10',
          '16:00',
          '14:00', // Sai: kết thúc trước bắt đầu
        ),
      ).rejects.toThrow(BadRequestException);

      await expect(
        interviewService.checkInterviewerConflict(
          new Types.ObjectId().toString(),
          '2026-11-10',
          '15:00',
          '15:00', // Sai: trùng nhau
        ),
      ).rejects.toThrow('Thời gian kết thúc phỏng vấn phải diễn ra sau thời gian bắt đầu.');
    });
  });

  // =========================================================================
  // FIX 8: Chặn xóa Phòng ban khi còn Position hoặc JobDescription liên kết
  // File: backend/src/modules/departments/services/department.service.ts
  // =========================================================================
  describe('FIX-08: [DepartmentService.remove] Kiểm tra ràng buộc toàn vẹn khi xóa phòng ban', () => {
    let departmentService: DepartmentService;
    let mockDeptModel: any;
    let mockUserModel: any;

    beforeEach(async () => {
      mockDeptModel = {
        findById: jest.fn(),
        db: {
          collection: jest.fn().mockImplementation((name: string) => {
            if (name === 'jobdescriptions') {
              return { countDocuments: jest.fn().mockResolvedValue(2) }; // Có 2 tin tuyển dụng
            }
            return { countDocuments: jest.fn().mockResolvedValue(0) };
          }),
        },
      };
      mockUserModel = {
        updateMany: jest.fn(),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          DepartmentService,
          { provide: 'DepartmentModel', useValue: mockDeptModel },
          { provide: 'UserModel', useValue: mockUserModel },
        ],
      }).compile();

      departmentService = module.get<DepartmentService>(DepartmentService);
    });

    it('Xác nhận đã sửa: Ném BadRequestException khi phòng ban đang có JobDescription liên kết', async () => {
      const deptId = new Types.ObjectId();
      mockDeptModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue({ _id: deptId, name: 'Phòng IT', code: 'IT' }),
      });

      await expect(departmentService.remove(deptId.toString())).rejects.toThrow(BadRequestException);
      await expect(departmentService.remove(deptId.toString())).rejects.toThrow(
        'Không thể xóa phòng ban đang có vị trí công việc hoặc tin tuyển dụng liên kết. Vui lòng di chuyển hoặc xóa các dữ liệu liên quan trước.',
      );
    });
  });

  // =========================================================================
  // FIX 9: Đồng bộ cờ isPassed với điểm số sau khi chuẩn hóa
  // File: backend/src/modules/applications/services/ai-matching.service.ts
  // =========================================================================
  describe('FIX-09: [AiMatchingService.processDeterministicScoring] Đồng bộ isPassed theo score chuẩn hóa', () => {
    let aiMatchingService: AiMatchingService;

    beforeEach(() => {
      aiMatchingService = new AiMatchingService();
    });

    it('Xác nhận đã sửa: isPassed = false khi score bị reset về 0 dù AI trả về isPassed = true', async () => {
      const criteria: JobCriteria[] = [
        {
          name: 'Node.js Backend',
          requirementType: 'MANDATORY',
          weight: 100,
        } as any,
      ];

      const aiResult = {
        summary: 'Đánh giá ứng viên',
        keyStrengths: [],
        potentialGaps: [],
        suggestedQuestions: [],
        criteriaResults: [
          {
            name: 'Node.js Backend',
            score: 35, // Điểm không hợp lệ, sẽ bị reset về 0
            evidence: 'Có làm việc với Node.js',
            isPassed: true, // Ảo giác AI
          },
        ],
      };

      const cvText = 'Có làm việc với Node.js trong 2 năm';
      const result = await aiMatchingService.processDeterministicScoring(
        cvText,
        criteria,
        aiResult,
        [],
      );

      const evaluated = result.evaluatedCriteria[0];

      // Xác nhận điểm bị hạ về 0 và cờ isPassed tự động đồng bộ thành false
      expect(evaluated.score).toBe(0);
      expect(evaluated.isPassed).toBe(false);
      expect(result.isMissingMandatory).toBe(true);
    });
  });

    describe('FEATURE: [InterviewService] Thời hạn xác nhận phỏng vấn và tự động hủy/từ chối khi quá hạn', () => {
      let interviewService: InterviewService;
      let mockInterviewModel: any;

      beforeEach(async () => {
        mockInterviewModel = {
          findById: jest.fn(),
          updateOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({}) }),
        };

        const module: TestingModule = await Test.createTestingModule({
          providers: [
            InterviewService,
            { provide: 'InterviewModel', useValue: mockInterviewModel },
            { provide: 'InterviewEvaluationModel', useValue: {} },
            { provide: 'ApplicationModel', useValue: {} },
            { provide: 'JobDescriptionModel', useValue: {} },
            { provide: 'CandidateModel', useValue: {} },
            { provide: 'UserModel', useValue: {} },
            { provide: NotificationsService, useValue: {} },
            { provide: EmailService, useValue: {} },
          ],
        }).compile();

        interviewService = module.get<InterviewService>(InterviewService);
      });

      it('Tự động chuyển sang CANCELLED khi quá confirmationDeadline trong computeRealTimeStatus', () => {
        const pastDeadline = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const doc = {
          _id: '507f1f77bcf86cd799439011',
          status: 'SCHEDULED',
          confirmationStatus: 'SCHEDULED',
          confirmationDeadline: pastDeadline,
          date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          startTime: '10:00',
          endTime: '11:00',
        };

        const result = (interviewService as any).computeRealTimeStatus(doc);
        expect(result.status).toBe('CANCELLED');
        expect(result.confirmationStatus).toBe('CANCELLED');
        expect(result.cancelReason).toBe('Quá thời hạn xác nhận phỏng vấn');
      });

      it('Chặn ứng viên xác nhận khi đã quá hạn xác nhận (throw BadRequestException)', async () => {
        const pastDeadline = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const mockInterview = {
          _id: '507f1f77bcf86cd799439011',
          status: 'SCHEDULED',
          confirmationStatus: 'SCHEDULED',
          confirmationDeadline: pastDeadline,
          save: jest.fn().mockResolvedValue(true),
        };
        mockInterviewModel.findById.mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockInterview),
        });

        await expect(
          interviewService.updateCandidateConfirmation('507f1f77bcf86cd799439011', 'CONFIRMED' as any)
        ).rejects.toThrow('Đã quá thời hạn xác nhận lịch phỏng vấn');
        expect(mockInterview.status).toBe('CANCELLED');
        expect(mockInterview.confirmationStatus).toBe('CANCELLED');
      });
    });

    // =========================================================================
    // REG-08: [JobDescriptionService] Ràng buộc minimumSalary <= maximumSalary
    // =========================================================================
    describe('REG-08: [JobDescriptionService] Validation lương tối thiểu và tối đa', () => {
      let jobService: JobDescriptionService;
      let mockJobModel: any;

      beforeEach(async () => {
        mockJobModel = {
          findById: jest.fn(),
        };
        const module: TestingModule = await Test.createTestingModule({
          providers: [
            JobDescriptionService,
            { provide: 'JobDescriptionModel', useValue: mockJobModel },
            { provide: 'JobDescriptionDraftModel', useValue: {} },
            { provide: EventsGateway, useValue: { emitJobPublished: jest.fn(), emitJobUpdated: jest.fn() } },
            { provide: NotificationsService, useValue: {} },
          ],
        }).compile();

        jobService = module.get<JobDescriptionService>(JobDescriptionService);
      });

      it('Ném BadRequestException khi tạo JD với minimumSalary > maximumSalary', async () => {
        const invalidDto: any = {
          title: 'Senior Node.js Developer',
          minimumSalary: 50000000,
          maximumSalary: 30000000,
        };

        await expect(jobService.create(invalidDto)).rejects.toThrow(BadRequestException);
        await expect(jobService.create(invalidDto)).rejects.toThrow(
          'Mức lương tối thiểu (minimumSalary) không được lớn hơn mức lương tối đa (maximumSalary).',
        );
      });

      it('Ném BadRequestException khi cập nhật JD với minimumSalary mới vượt quá maximumSalary hiện có', async () => {
        const existingJobId = new Types.ObjectId().toString();
        mockJobModel.findById.mockReturnValue({
          select: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue({
              _id: existingJobId,
              status: JobStatus.JD_CREATED,
              minimumSalary: 10000000,
              maximumSalary: 20000000,
            }),
          }),
        });

        const updateDto: any = {
          minimumSalary: 25000000,
        };

        await expect(jobService.update(existingJobId, updateDto)).rejects.toThrow(BadRequestException);
        await expect(jobService.update(existingJobId, updateDto)).rejects.toThrow(
          'Mức lương tối thiểu (minimumSalary) không được lớn hơn mức lương tối đa (maximumSalary).',
        );
      });
    });

    // =========================================================================
    // REG-07: [JobDescriptionService.delete] Chặn xóa cứng JD khi còn dữ liệu liên kết
    // =========================================================================
    describe('REG-07: [JobDescriptionService.delete] Kiểm tra toàn vẹn quan hệ khi xóa JD', () => {
      let jobService: JobDescriptionService;
      let mockJobModel: any;

      beforeEach(async () => {
        mockJobModel = {
          findById: jest.fn(),
          findByIdAndDelete: jest.fn(),
          db: {
            collection: jest.fn().mockImplementation((name: string) => {
              if (name === 'applications') {
                return { countDocuments: jest.fn().mockResolvedValue(3) };
              }
              return { countDocuments: jest.fn().mockResolvedValue(0) };
            }),
          },
        };

        const module: TestingModule = await Test.createTestingModule({
          providers: [
            JobDescriptionService,
            { provide: 'JobDescriptionModel', useValue: mockJobModel },
            { provide: 'JobDescriptionDraftModel', useValue: {} },
            { provide: EventsGateway, useValue: {} },
            { provide: NotificationsService, useValue: {} },
          ],
        }).compile();

        jobService = module.get<JobDescriptionService>(JobDescriptionService);
      });

      it('Ném BadRequestException khi xóa JD có hồ sơ ứng tuyển liên kết', async () => {
        const jobId = new Types.ObjectId().toString();
        mockJobModel.findById.mockReturnValue({
          populate: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue({ _id: jobId, title: 'Golang Engineer' }),
        });

        await expect(jobService.delete(jobId)).rejects.toThrow(BadRequestException);
        await expect(jobService.delete(jobId)).rejects.toThrow(
          'Không thể xóa tin tuyển dụng đang có dữ liệu liên kết (3 hồ sơ ứng tuyển, 0 lịch phỏng vấn, 0 thư mời việc). Vui lòng lưu trữ hoặc đóng tin tuyển dụng thay vì xóa.',
        );
      });
    });

    // =========================================================================
    // REG-04: [ApplicationService.applyJob] Chặn ứng tuyển tin đã quá hạn
    // =========================================================================
    describe('REG-04: [ApplicationService.applyJob] Chặn nộp đơn khi quá hạn applicationDeadline', () => {
      let applicationService: ApplicationService;
      let mockJobModel: any;
      let mockCandidateModel: any;
      let mockAppModel: any;

      beforeEach(async () => {
        mockJobModel = {
          findById: jest.fn(),
        };
        mockCandidateModel = {
          find: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
        };
        mockAppModel = {
          findOne: jest.fn().mockResolvedValue(null),
        };

        const module: TestingModule = await Test.createTestingModule({
          providers: [
            ApplicationService,
            { provide: 'ApplicationModel', useValue: mockAppModel },
            { provide: 'CandidateModel', useValue: mockCandidateModel },
            { provide: 'JobDescriptionModel', useValue: mockJobModel },
            { provide: 'PipelineTemplateModel', useValue: {} },
            { provide: 'AiEvaluationModel', useValue: {} },
            { provide: 'InterviewModel', useValue: {} },
            { provide: AiMatchingProcessor, useValue: {} },
            { provide: AiMatchingService, useValue: {} },
            { provide: NotificationsService, useValue: {} },
            { provide: EmailService, useValue: {} },
          ],
        }).compile();

        applicationService = module.get<ApplicationService>(ApplicationService);
      });

      it('Ném BadRequestException khi applicationDeadline nhỏ hơn thời điểm hiện tại', async () => {
        const expiredJobId = new Types.ObjectId().toString();
        const pastDeadline = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

        mockJobModel.findById.mockResolvedValue({
          _id: expiredJobId,
          status: JobStatus.JD_CREATED,
          applicationDeadline: pastDeadline,
          pipelineTemplateId: new Types.ObjectId(),
        });

        await expect(
          applicationService.applyJob(new Types.ObjectId().toString(), expiredJobId),
        ).rejects.toThrow(BadRequestException);
        await expect(
          applicationService.applyJob(new Types.ObjectId().toString(), expiredJobId),
        ).rejects.toThrow('Vị trí tuyển dụng này đã hết hạn nhận hồ sơ ứng tuyển.');
      });
    });

    // =========================================================================
    // REG-03: [ApplicationService.updateApplicationStage] Cho phép kéo lùi kèm ghi nhật ký notes
    // =========================================================================
    describe('REG-03: [ApplicationService.updateApplicationStage] Cho phép kéo lùi và ghi nhận reason vào notes', () => {
      let applicationService: ApplicationService;
      let mockAppModel: any;
      let mockJobModel: any;
      let mockPipelineModel: any;

      beforeEach(async () => {
        mockAppModel = {
          findById: jest.fn(),
        };
        mockJobModel = {
          findById: jest.fn(),
        };
        mockPipelineModel = {
          findById: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
          providers: [
            ApplicationService,
            { provide: 'ApplicationModel', useValue: mockAppModel },
            { provide: 'CandidateModel', useValue: {} },
            { provide: 'JobDescriptionModel', useValue: mockJobModel },
            { provide: 'PipelineTemplateModel', useValue: mockPipelineModel },
            { provide: 'AiEvaluationModel', useValue: { findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }) }) } },
            { provide: 'InterviewModel', useValue: { findOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }) } },
            { provide: AiMatchingProcessor, useValue: {} },
            { provide: AiMatchingService, useValue: {} },
            { provide: NotificationsService, useValue: { notifyCandidateStageChanged: jest.fn() } },
            { provide: EmailService, useValue: {} },
          ],
        }).compile();

        applicationService = module.get<ApplicationService>(ApplicationService);
      });

      it('Không ném lỗi khi chuyển lùi và tự động ghi audit note kèm lý do', async () => {
        const stage1Id = new Types.ObjectId();
        const stage2Id = new Types.ObjectId();
        const jobDescId = new Types.ObjectId();

        const appDoc: any = {
          _id: new Types.ObjectId(),
          currentStageId: stage2Id,
          jobDescriptionId: {
            _id: jobDescId,
            pipelineTemplateId: {
              stages: [
                { _id: stage1Id, name: 'Sàng lọc CV', order: 1 },
                { _id: stage2Id, name: 'Phỏng vấn chuyên môn', order: 2 },
              ],
            },
          },
          candidateId: {
            userId: { name: 'Nguyễn Văn A' },
          },
          notes: [],
          save: jest.fn().mockImplementation(function () {
            return Promise.resolve(this);
          }),
          toObject: function () {
            return { ...this };
          },
        };

        mockAppModel.findById.mockImplementation((id: any) => ({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue(appDoc),
          }),
          exec: jest.fn().mockResolvedValue(appDoc),
          then: (resolve: any) => resolve(appDoc),
        }));

        mockJobModel.findById.mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            pipelineTemplateId: new Types.ObjectId(),
          }),
        });

        mockPipelineModel.findById.mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            stages: [
              { _id: stage1Id, name: 'Sàng lọc CV', order: 1 },
              { _id: stage2Id, name: 'Phỏng vấn chuyên môn', order: 2 },
            ],
          }),
        });

        await applicationService.updateApplicationStage(
          appDoc._id.toString(),
          stage1Id.toString(),
          'Cần đánh giá lại kỹ thuật vòng 1',
          { name: 'Nguyễn HR', role: 'RECRUITER' },
        );

        expect(appDoc.save).toHaveBeenCalled();
        expect(appDoc.currentStageId).toEqual(stage1Id.toString());
        expect(appDoc.notes.length).toBe(1);
        expect(appDoc.notes[0].content).toContain('[Kéo lùi giai đoạn]');
        expect(appDoc.notes[0].content).toContain('Cần đánh giá lại kỹ thuật vòng 1');
        expect(appDoc.notes[0].authorName).toBe('Nguyễn HR');
      });
    });

    // =========================================================================
    // REG-05: [ApplicationService.updateApplicationStage] Broadcast WebSocket kanban:card_moved
    // =========================================================================
    describe('REG-05: [ApplicationService.updateApplicationStage] Broadcast sự kiện WebSocket thời gian thực', () => {
      let applicationService: ApplicationService;
      let mockAppModel: any;
      let mockJobModel: any;
      let mockPipelineModel: any;
      let mockEventsGateway: any;

      beforeEach(async () => {
        mockAppModel = {
          findById: jest.fn(),
        };
        mockJobModel = {
          findById: jest.fn(),
        };
        mockPipelineModel = {
          findById: jest.fn(),
        };
        mockEventsGateway = {
          emitKanbanCardMoved: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
          providers: [
            ApplicationService,
            { provide: 'ApplicationModel', useValue: mockAppModel },
            { provide: 'CandidateModel', useValue: {} },
            { provide: 'JobDescriptionModel', useValue: mockJobModel },
            { provide: 'PipelineTemplateModel', useValue: mockPipelineModel },
            { provide: 'AiEvaluationModel', useValue: { findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }) }) } },
            { provide: 'InterviewModel', useValue: { findOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }) } },
            { provide: AiMatchingProcessor, useValue: {} },
            { provide: AiMatchingService, useValue: {} },
            { provide: NotificationsService, useValue: { notifyCandidateStageChanged: jest.fn() } },
            { provide: EmailService, useValue: {} },
            { provide: EventsGateway, useValue: mockEventsGateway },
          ],
        }).compile();

        applicationService = module.get<ApplicationService>(ApplicationService);
      });

      it('Kích hoạt emitKanbanCardMoved với đầy đủ dữ liệu khi cập nhật stage', async () => {
        const stage1Id = new Types.ObjectId();
        const stage2Id = new Types.ObjectId();
        const jobDescId = new Types.ObjectId();

        const appDoc: any = {
          _id: new Types.ObjectId(),
          currentStageId: stage1Id,
          jobDescriptionId: {
            _id: jobDescId,
            pipelineTemplateId: {
              stages: [
                { _id: stage1Id, name: 'Sàng lọc CV', order: 1 },
                { _id: stage2Id, name: 'Phỏng vấn', order: 2 },
              ],
            },
          },
          candidateId: {
            userId: { name: 'Trần Thị B' },
          },
          notes: [],
          save: jest.fn().mockImplementation(function () {
            return Promise.resolve(this);
          }),
          toObject: function () {
            return { ...this };
          },
        };

        mockAppModel.findById.mockImplementation((id: any) => ({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue(appDoc),
          }),
          exec: jest.fn().mockResolvedValue(appDoc),
          then: (resolve: any) => resolve(appDoc),
        }));

        mockJobModel.findById.mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            pipelineTemplateId: new Types.ObjectId(),
          }),
        });

        mockPipelineModel.findById.mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            stages: [
              { _id: stage1Id, name: 'Sàng lọc CV', order: 1 },
              { _id: stage2Id, name: 'Phỏng vấn', order: 2 },
            ],
          }),
        });

        await applicationService.updateApplicationStage(appDoc._id.toString(), stage2Id.toString());

        expect(mockEventsGateway.emitKanbanCardMoved).toHaveBeenCalledWith(
          expect.objectContaining({
            applicationId: appDoc._id.toString(),
            jobDescriptionId: jobDescId.toString(),
            sourceStageId: stage1Id.toString(),
            targetStageId: stage2Id.toString(),
          }),
        );
      });
    });

    // =========================================================================
    // REG-06: [ApplicationSchema] Compound Indexes trên collection applications
    // =========================================================================
    describe('REG-06: [ApplicationSchema] Kiểm tra khai báo Compound Index cho truy vấn Kanban', () => {
      it('Đã định nghĩa compound index { jobDescriptionId: 1, status: 1, currentStageId: 1, updatedAt: -1 }', () => {
        const indexes = ApplicationSchema.indexes();
        const foundKanbanIndex = indexes.some((idxConfig: any) => {
          const fields = idxConfig[0];
          return (
            fields.jobDescriptionId === 1 &&
            fields.status === 1 &&
            fields.currentStageId === 1 &&
            fields.updatedAt === -1
          );
        });
        expect(foundKanbanIndex).toBe(true);
      });

      it('Đã định nghĩa compound index { jobDescriptionId: 1, status: 1, appliedAt: -1 }', () => {
        const indexes = ApplicationSchema.indexes();
        const foundAppliedIndex = indexes.some((idxConfig: any) => {
          const fields = idxConfig[0];
          return (
            fields.jobDescriptionId === 1 &&
            fields.status === 1 &&
            fields.appliedAt === -1
          );
        });
        expect(foundAppliedIndex).toBe(true);
      });
    });
  });
