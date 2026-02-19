import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';

describe('JobsController', () => {
  let controller: JobsController;
  let mockJobsService: jest.Mocked<Pick<JobsService, 'createQueuedJob' | 'listUserJobs' | 'getUserJobById'>>;

  const jwtUser = { sub: 'user-1', username: 'alice' };

  const jobResponse = {
    id: 'job-id',
    userId: 'user-1',
    originalFilename: 'data.csv',
    storedFilename: 'uuid-data.csv',
    status: 'queued' as const,
    attempts: 0,
    maxAttempts: 3,
    createdAt: new Date(),
    updatedAt: new Date(),
    startedAt: undefined,
    completedAt: undefined,
    lastError: undefined
  };

  beforeEach(async () => {
    mockJobsService = {
      createQueuedJob: jest.fn().mockResolvedValue(jobResponse),
      listUserJobs: jest.fn().mockResolvedValue([jobResponse]),
      getUserJobById: jest.fn().mockResolvedValue(jobResponse)
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobsController],
      providers: [{ provide: JobsService, useValue: mockJobsService }]
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(JobsController);
  });

  afterEach(() => jest.clearAllMocks());

  describe('upload', () => {
    it('throws BadRequestException when no file is provided', async () => {
      await expect(controller.upload(jwtUser, undefined)).rejects.toThrow(BadRequestException);
    });

    it('does not call JobsService when file is missing', async () => {
      await expect(controller.upload(jwtUser, undefined)).rejects.toThrow();
      expect(mockJobsService.createQueuedJob).not.toHaveBeenCalled();
    });

    it('passes file metadata and user id to JobsService.createQueuedJob', async () => {
      const file = { originalname: 'data.csv', filename: 'uuid-data.csv' } as Express.Multer.File;

      await controller.upload(jwtUser, file);

      expect(mockJobsService.createQueuedJob).toHaveBeenCalledWith({
        userId: 'user-1',
        originalFilename: 'data.csv',
        storedFilename: 'uuid-data.csv'
      });
    });

    it('returns the job created by JobsService', async () => {
      const file = { originalname: 'data.csv', filename: 'uuid-data.csv' } as Express.Multer.File;

      const result = await controller.upload(jwtUser, file);

      expect(result).toBe(jobResponse);
    });
  });

  describe('list', () => {
    it('calls JobsService.listUserJobs with the authenticated user id', async () => {
      await controller.list(jwtUser);

      expect(mockJobsService.listUserJobs).toHaveBeenCalledWith('user-1');
    });

    it('returns the jobs array from JobsService', async () => {
      const result = await controller.list(jwtUser);

      expect(result).toEqual([jobResponse]);
    });
  });

  describe('getById', () => {
    it('calls JobsService.getUserJobById with job id and user id', async () => {
      await controller.getById(jwtUser, 'job-id');

      expect(mockJobsService.getUserJobById).toHaveBeenCalledWith('job-id', 'user-1');
    });

    it('returns the job from JobsService', async () => {
      const result = await controller.getById(jwtUser, 'job-id');

      expect(result).toBe(jobResponse);
    });
  });
});
