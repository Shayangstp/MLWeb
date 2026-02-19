import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import axios from 'axios';
import { ObjectId } from 'mongodb';
import { DatabaseService } from '../database/database.service';
import { WorkerService } from './worker.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('WorkerService', () => {
  let service: WorkerService;
  let mockJobsRepo: jest.Mocked<{
    findOneAndUpdate: jest.Mock;
    updateOne: jest.Mock;
    updateMany: jest.Mock;
  }>;
  let mockLocksRepo: jest.Mocked<{
    insertOne: jest.Mock;
    findOneAndUpdate: jest.Mock;
    updateOne: jest.Mock;
  }>;
  let configValues: Record<string, unknown>;

  const makeJob = (overrides: Record<string, unknown> = {}) => ({
    _id: new ObjectId(),
    userId: 'user-1',
    originalFilename: 'file.txt',
    storedFilename: 'uuid.txt',
    status: 'queued' as const,
    attempts: 1,
    maxAttempts: 3,
    lockToken: 'job-lock-token',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  });

  /**
   * The lock repo's findOneAndUpdate must echo back the lockToken that the
   * service wrote into $set so that acquireGlobalLock's equality check passes.
   */
  const makeLockRepoGrantsLock = () => {
    mockLocksRepo.findOneAndUpdate.mockImplementation(
      (_filter: unknown, update: { $set: { lockToken: string } }) =>
        Promise.resolve({ lockToken: update.$set.lockToken })
    );
  };

  beforeEach(async () => {
    jest.useFakeTimers();

    mockJobsRepo = {
      findOneAndUpdate: jest.fn(),
      updateOne: jest.fn().mockResolvedValue({}),
      updateMany: jest.fn().mockResolvedValue({})
    };

    mockLocksRepo = {
      insertOne: jest.fn().mockResolvedValue({}),
      findOneAndUpdate: jest.fn(),
      updateOne: jest.fn().mockResolvedValue({})
    };

    configValues = {
      WORKER_ENABLED: 'true',
      WORKER_GLOBAL_LOCK_MS: 5000,
      WORKER_JOB_LOCK_MS: 60000,
      ML_WORKER_URL: 'http://ml-worker:8000'
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkerService,
        {
          provide: DatabaseService,
          useValue: { jobsRepository: mockJobsRepo, workerLocksRepository: mockLocksRepo }
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string, def?: unknown) => configValues[key] ?? def)
          }
        }
      ]
    }).compile();

    service = module.get(WorkerService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  describe('handleTick', () => {
    it('does nothing when WORKER_ENABLED is not "true"', async () => {
      configValues['WORKER_ENABLED'] = 'false';
      const spy = jest.spyOn(service, 'processTick');

      await service.handleTick();

      expect(spy).not.toHaveBeenCalled();
    });

    it('calls processTick when WORKER_ENABLED is "true"', async () => {
      const spy = jest.spyOn(service, 'processTick').mockResolvedValue(undefined);

      await service.handleTick();

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('processTick', () => {
    it('skips the tick if a previous tick is still running', async () => {
      (service as unknown as { running: boolean }).running = true;

      await service.processTick();

      expect(mockLocksRepo.findOneAndUpdate).not.toHaveBeenCalled();
      (service as unknown as { running: boolean }).running = false;
    });

    it('skips processing when the global lock cannot be acquired', async () => {
      // Returning null means the lock row was not updated (lock still held)
      mockLocksRepo.findOneAndUpdate.mockResolvedValue(null);

      await service.processTick();

      expect(mockJobsRepo.findOneAndUpdate).not.toHaveBeenCalled();
    });

    it('does nothing when no queued job exists', async () => {
      makeLockRepoGrantsLock();
      mockJobsRepo.findOneAndUpdate.mockResolvedValue(null);

      await service.processTick();

      expect(mockJobsRepo.updateOne).not.toHaveBeenCalled();
    });

    it('always releases global lock even when no job is claimed', async () => {
      makeLockRepoGrantsLock();
      mockJobsRepo.findOneAndUpdate.mockResolvedValue(null);

      await service.processTick();

      expect(mockLocksRepo.updateOne).toHaveBeenCalledTimes(1);
    });

    it('resets the running flag after completing a tick', async () => {
      makeLockRepoGrantsLock();
      mockJobsRepo.findOneAndUpdate.mockResolvedValue(null);

      await service.processTick();

      expect((service as unknown as { running: boolean }).running).toBe(false);
    });
  });

  describe('processJob — ML worker success', () => {
    const setupWithJob = (job: ReturnType<typeof makeJob>) => {
      makeLockRepoGrantsLock();
      mockJobsRepo.findOneAndUpdate.mockResolvedValue(job);
      mockedAxios.post.mockResolvedValue({ data: { status: 'done' } });
    };

    it('marks the job as "succeeded" when ML worker returns 200', async () => {
      const job = makeJob({ attempts: 1 });
      setupWithJob(job);

      await service.processTick();

      const [, update] = mockJobsRepo.updateOne.mock.calls[0] as [unknown, { $set: { status: string } }];
      expect(update.$set.status).toBe('succeeded');
    });

    it('sets completedAt and clears lockToken on success', async () => {
      const job = makeJob({ attempts: 1 });
      setupWithJob(job);

      await service.processTick();

      const [, update] = mockJobsRepo.updateOne.mock.calls[0] as [
        unknown,
        { $set: { completedAt: Date | null; lockToken: null } }
      ];
      expect(update.$set.completedAt).toBeInstanceOf(Date);
      expect(update.$set.lockToken).toBeNull();
    });

    it('posts job metadata to the configured ML worker URL', async () => {
      const job = makeJob();
      setupWithJob(job);

      await service.processTick();

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://ml-worker:8000/process',
        expect.objectContaining({
          jobId: job._id.toHexString(),
          userId: job.userId,
          originalFilename: job.originalFilename,
          storedFilename: job.storedFilename
        })
      );
    });
  });

  describe('processJob — ML worker failure', () => {
    const setupWithJob = (job: ReturnType<typeof makeJob>) => {
      makeLockRepoGrantsLock();
      mockJobsRepo.findOneAndUpdate.mockResolvedValue(job);
      mockedAxios.post.mockRejectedValue(new Error('connection refused'));
    };

    it('requeues the job as "queued" when attempts < maxAttempts', async () => {
      const job = makeJob({ attempts: 1, maxAttempts: 3 });
      setupWithJob(job);

      await service.processTick();

      const [, update] = mockJobsRepo.updateOne.mock.calls[0] as [unknown, { $set: { status: string } }];
      expect(update.$set.status).toBe('queued');
    });

    it('marks the job as "failed" when attempts equal maxAttempts', async () => {
      const job = makeJob({ attempts: 3, maxAttempts: 3 });
      setupWithJob(job);

      await service.processTick();

      const [, update] = mockJobsRepo.updateOne.mock.calls[0] as [unknown, { $set: { status: string } }];
      expect(update.$set.status).toBe('failed');
    });

    it('stores the error message in lastError on failure', async () => {
      const job = makeJob({ attempts: 3, maxAttempts: 3 });
      setupWithJob(job);

      await service.processTick();

      const [, update] = mockJobsRepo.updateOne.mock.calls[0] as [unknown, { $set: { lastError: string } }];
      expect(update.$set.lastError).toBe('connection refused');
    });

    it('clears lockToken on failure regardless of retry decision', async () => {
      const job = makeJob({ attempts: 1, maxAttempts: 3 });
      setupWithJob(job);

      await service.processTick();

      const [, update] = mockJobsRepo.updateOne.mock.calls[0] as [unknown, { $set: { lockToken: null } }];
      expect(update.$set.lockToken).toBeNull();
    });
  });
});
