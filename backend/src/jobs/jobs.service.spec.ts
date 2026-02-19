import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ObjectId } from 'mongodb';
import { DatabaseService } from '../database/database.service';
import { JobsService } from './jobs.service';

describe('JobsService', () => {
  let service: JobsService;
  let mockJobsRepo: jest.Mocked<{
    create: jest.Mock;
    insertOne: jest.Mock;
    findOneBy: jest.Mock;
    find: jest.Mock;
  }>;

  const makeJob = (overrides: Record<string, unknown> = {}) => ({
    _id: new ObjectId(),
    userId: 'user-id-1',
    originalFilename: 'report.pdf',
    storedFilename: 'uuid-report.pdf',
    status: 'queued' as const,
    attempts: 0,
    maxAttempts: 3,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    startedAt: undefined,
    completedAt: undefined,
    lastError: undefined,
    ...overrides
  });

  beforeEach(async () => {
    mockJobsRepo = {
      create: jest.fn(),
      insertOne: jest.fn(),
      findOneBy: jest.fn(),
      find: jest.fn()
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        { provide: DatabaseService, useValue: { jobsRepository: mockJobsRepo } }
      ]
    }).compile();

    service = module.get(JobsService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('createQueuedJob', () => {
    const input = { userId: 'user-id-1', originalFilename: 'report.pdf', storedFilename: 'uuid.pdf' };

    it('creates job with status "queued", attempts 0, and maxAttempts 3', async () => {
      const job = makeJob();
      mockJobsRepo.create.mockReturnValue(job);
      mockJobsRepo.insertOne.mockResolvedValue({ insertedId: job._id });
      mockJobsRepo.findOneBy.mockResolvedValue(job);

      await service.createQueuedJob(input);

      const created = mockJobsRepo.create.mock.calls[0][0] as {
        status: string;
        attempts: number;
        maxAttempts: number;
      };
      expect(created.status).toBe('queued');
      expect(created.attempts).toBe(0);
      expect(created.maxAttempts).toBe(3);
    });

    it('persists userId, originalFilename, and storedFilename from input', async () => {
      const job = makeJob();
      mockJobsRepo.create.mockReturnValue(job);
      mockJobsRepo.insertOne.mockResolvedValue({ insertedId: job._id });
      mockJobsRepo.findOneBy.mockResolvedValue(job);

      await service.createQueuedJob(input);

      const created = mockJobsRepo.create.mock.calls[0][0] as {
        userId: string;
        originalFilename: string;
        storedFilename: string;
      };
      expect(created.userId).toBe('user-id-1');
      expect(created.originalFilename).toBe('report.pdf');
      expect(created.storedFilename).toBe('uuid.pdf');
    });

    it('returns normalized response with id as hex string', async () => {
      const job = makeJob();
      mockJobsRepo.create.mockReturnValue(job);
      mockJobsRepo.insertOne.mockResolvedValue({ insertedId: job._id });
      mockJobsRepo.findOneBy.mockResolvedValue(job);

      const result = await service.createQueuedJob(input);

      expect(result.id).toBe(job._id.toHexString());
      expect(result.status).toBe('queued');
      expect(result.attempts).toBe(0);
    });

    it('throws BadRequestException when inserted job cannot be fetched', async () => {
      mockJobsRepo.create.mockReturnValue({});
      mockJobsRepo.insertOne.mockResolvedValue({ insertedId: new ObjectId() });
      mockJobsRepo.findOneBy.mockResolvedValue(null);

      await expect(service.createQueuedJob(input)).rejects.toThrow(BadRequestException);
    });
  });

  describe('listUserJobs', () => {
    it('queries by userId and returns mapped jobs', async () => {
      const job = makeJob();
      mockJobsRepo.find.mockResolvedValue([job]);

      const results = await service.listUserJobs('user-id-1');

      expect(mockJobsRepo.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 'user-id-1' } })
      );
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe(job._id.toHexString());
    });

    it('returns empty array when user has no jobs', async () => {
      mockJobsRepo.find.mockResolvedValue([]);

      const results = await service.listUserJobs('user-id-1');

      expect(results).toEqual([]);
    });

    it('sorts results by createdAt descending', async () => {
      mockJobsRepo.find.mockResolvedValue([]);

      await service.listUserJobs('user-id-1');

      expect(mockJobsRepo.find).toHaveBeenCalledWith(
        expect.objectContaining({ order: { createdAt: 'DESC' } })
      );
    });
  });

  describe('getUserJobById', () => {
    it('throws BadRequestException for a non-ObjectId jobId', async () => {
      await expect(service.getUserJobById('not-valid', 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException when no job exists with the given id', async () => {
      mockJobsRepo.findOneBy.mockResolvedValue(null);

      await expect(service.getUserJobById(new ObjectId().toHexString(), 'user-1')).rejects.toThrow(
        NotFoundException
      );
    });

    it('throws ForbiddenException when job belongs to a different user', async () => {
      const job = makeJob({ userId: 'owner-id' });
      mockJobsRepo.findOneBy.mockResolvedValue(job);

      await expect(service.getUserJobById(job._id.toHexString(), 'other-user')).rejects.toThrow(
        ForbiddenException
      );
    });

    it('returns normalized job response when requester owns the job', async () => {
      const job = makeJob({ userId: 'owner-id' });
      mockJobsRepo.findOneBy.mockResolvedValue(job);

      const result = await service.getUserJobById(job._id.toHexString(), 'owner-id');

      expect(result.id).toBe(job._id.toHexString());
      expect(result.userId).toBe('owner-id');
      expect(result.status).toBe('queued');
    });
  });
});
