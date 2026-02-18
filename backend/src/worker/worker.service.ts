import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { randomUUID } from 'crypto';
import { JobEntity } from '../entities/job.entity';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class WorkerService implements OnModuleInit, OnModuleDestroy {
  /** Prevent overlapping ticks inside one process. */
  private readonly logger = new Logger(WorkerService.name);
  private running = false;
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService
  ) {}

  async onModuleInit() {
    // Create lock row once and recover interrupted jobs before polling starts.
    await this.ensureGlobalLockRow();
    await this.recoverStaleJobs();

    this.timer = setInterval(() => {
      void this.handleTick();
    }, 1000);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async handleTick() {
    // Worker loop can be toggled off via env for tests or troubleshooting.
    const enabled = this.configService.get<string>('WORKER_ENABLED', 'true');
    if (enabled !== 'true') {
      return;
    }

    await this.processTick();
  }

  async processTick() {
    if (this.running) {
      return;
    }

    this.running = true;

    const lockToken = randomUUID();
    // Global lock prevents multiple backend replicas from claiming jobs simultaneously.
    const acquired = await this.acquireGlobalLock(lockToken);
    if (!acquired) {
      this.running = false;
      return;
    }

    try {
      const claimedJob = await this.claimOneQueuedJob();
      if (!claimedJob) {
        return;
      }

      await this.processJob(claimedJob);
    } finally {
      await this.releaseGlobalLock(lockToken);
      this.running = false;
    }
  }

  /** Ensure singleton global lock document exists in worker_locks. */
  private async ensureGlobalLockRow() {
    const locksRepository = this.databaseService.workerLocksRepository;
    const now = new Date();
    try {
      await locksRepository.insertOne({
        key: 'global',
        lockedUntil: new Date(0),
        createdAt: now,
        updatedAt: now
      });
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes('E11000')) {
        throw error;
      }
    }
  }

  /** Requeue processing jobs whose lock expired after crash/restart. */
  private async recoverStaleJobs() {
    const jobsRepository = this.databaseService.jobsRepository;
    const now = new Date();
    await jobsRepository.updateMany(
      {
        status: 'processing',
        lockUntil: { $lt: now }
      },
      {
        $set: {
          status: 'queued',
          updatedAt: now,
          lastError: 'Recovered stale processing job on startup',
          lockUntil: null,
          lockToken: null
        }
      }
    );
  }

  /** Atomically acquire global lock when current lock is expired. */
  private async acquireGlobalLock(lockToken: string) {
    const locksRepository = this.databaseService.workerLocksRepository;
    const now = new Date();
    const lockMs = this.configService.get<number>('WORKER_GLOBAL_LOCK_MS', 5000);

    const updated = await locksRepository.findOneAndUpdate(
      {
        key: 'global',
        lockedUntil: { $lt: now }
      },
      {
        $set: {
          lockToken,
          lockedUntil: new Date(now.getTime() + Number(lockMs)),
          updatedAt: now
        }
      },
      {
        returnDocument: 'after'
      }
    );

    return Boolean(updated && updated.lockToken === lockToken);
  }

  /** Release global lock token after one tick completes. */
  private async releaseGlobalLock(lockToken: string) {
    const locksRepository = this.databaseService.workerLocksRepository;
    const now = new Date();
    await locksRepository.updateOne(
      {
        key: 'global',
        lockToken
      },
      {
        $set: {
          lockToken: null,
          lockedUntil: new Date(0),
          updatedAt: now
        }
      }
    );
  }

  /** Atomically claim exactly one queued job and mark it processing. */
  private async claimOneQueuedJob() {
    const jobsRepository = this.databaseService.jobsRepository;
    const now = new Date();
    const jobLockMs = this.configService.get<number>('WORKER_JOB_LOCK_MS', 60000);
    const lockToken = randomUUID();

    const updated = await jobsRepository.findOneAndUpdate(
      {
        status: 'queued'
      },
      {
        $set: {
          status: 'processing',
          startedAt: now,
          updatedAt: now,
          lockUntil: new Date(now.getTime() + Number(jobLockMs)),
          lockToken
        },
        $inc: {
          attempts: 1
        }
      },
      {
        sort: { createdAt: 1 },
        returnDocument: 'after'
      }
    );

    return updated ? (updated as JobEntity) : null;
  }

  /** Call external ML service and persist terminal or retry state. */
  private async processJob(job: JobEntity) {
    const jobsRepository = this.databaseService.jobsRepository;
    const mlWorkerUrl = this.configService.get<string>(
      'ML_WORKER_URL',
      'http://ml-worker:8000'
    );
    const now = new Date();

    try {
      await axios.post(`${mlWorkerUrl}/process`, {
        jobId: job._id.toHexString(),
        userId: job.userId,
        originalFilename: job.originalFilename,
        storedFilename: job.storedFilename
      });

      await jobsRepository.updateOne(
        {
          _id: job._id,
          lockToken: job.lockToken
        },
        {
          $set: {
            status: 'succeeded',
            completedAt: now,
            updatedAt: now,
            lockUntil: null,
            lockToken: null,
            lastError: null
          }
        }
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'unknown worker error';
      const shouldRequeue = job.attempts < job.maxAttempts;

      await jobsRepository.updateOne(
        {
          _id: job._id,
          lockToken: job.lockToken
        },
        {
          $set: {
            status: shouldRequeue ? 'queued' : 'failed',
            updatedAt: now,
            completedAt: shouldRequeue ? null : now,
            lockUntil: null,
            lockToken: null,
            lastError: errorMessage
          }
        }
      );

      this.logger.warn(
        `Job ${job._id.toHexString()} failed: ${errorMessage}. Requeued: ${shouldRequeue}`
      );
    }
  }
}
