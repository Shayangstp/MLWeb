import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { JobEntity } from '../entities/job.entity';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class JobsService {
  constructor(private readonly databaseService: DatabaseService) {}

  /** Create a new queued job after file upload is persisted on disk. */
  async createQueuedJob(input: {
    userId: string;
    originalFilename: string;
    storedFilename: string;
  }) {
    const jobsRepository = this.databaseService.jobsRepository;

    const now = new Date();
    const job = jobsRepository.create({
      userId: input.userId,
      originalFilename: input.originalFilename,
      storedFilename: input.storedFilename,
      status: 'queued',
      attempts: 0,
      maxAttempts: 3,
      createdAt: now,
      updatedAt: now
    });

    const insertResult = await jobsRepository.insertOne(job);
    const created = await jobsRepository.findOneBy({ _id: insertResult.insertedId });

    if (!created) {
      throw new BadRequestException('failed to create job');
    }

    return this.toResponse(created);
  }

  /** Return jobs for authenticated user, newest first. */
  async listUserJobs(userId: string) {
    const jobsRepository = this.databaseService.jobsRepository;

    const jobs = await jobsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' }
    });

    return jobs.map((job) => this.toResponse(job));
  }

  /** Return a single job when the requester owns it. */
  async getUserJobById(jobId: string, userId: string) {
    const jobsRepository = this.databaseService.jobsRepository;

    if (!ObjectId.isValid(jobId)) {
      throw new BadRequestException('invalid job id');
    }

    const job = await jobsRepository.findOneBy({ _id: new ObjectId(jobId) });

    if (!job) {
      throw new NotFoundException('job not found');
    }

    if (job.userId !== userId) {
      throw new ForbiddenException('access denied to this job');
    }

    return this.toResponse(job);
  }

  /** Normalize DB document shape to stable API contract. */
  private toResponse(job: JobEntity) {
    return {
      id: job._id.toHexString(),
      userId: job.userId,
      originalFilename: job.originalFilename,
      storedFilename: job.storedFilename,
      status: job.status,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
      lastError: job.lastError
    };
  }
}
