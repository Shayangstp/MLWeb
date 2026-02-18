import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, MongoRepository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { JobEntity } from '../entities/job.entity';
import { WorkerLockEntity } from '../entities/worker-lock.entity';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  /** Shared TypeORM data source used across auth/jobs/worker modules. */
  private dataSource!: DataSource;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    // Initialize a single MongoDB connection for the whole backend process.
    this.dataSource = new DataSource({
      type: 'mongodb',
      url: this.configService.get<string>('MONGO_URI', 'mongodb://localhost:27017/mlweb'),
      entities: [UserEntity, JobEntity, WorkerLockEntity],
      synchronize: true
    });

    await this.dataSource.initialize();
  }

  async onModuleDestroy() {
    // Ensure the DB connection is closed during graceful shutdown.
    if (this.dataSource?.isInitialized) {
      await this.dataSource.destroy();
    }
  }

  get usersRepository(): MongoRepository<UserEntity> {
    return this.dataSource.getMongoRepository(UserEntity);
  }

  get jobsRepository(): MongoRepository<JobEntity> {
    return this.dataSource.getMongoRepository(JobEntity);
  }

  get workerLocksRepository(): MongoRepository<WorkerLockEntity> {
    return this.dataSource.getMongoRepository(WorkerLockEntity);
  }

  getDataSource(): DataSource {
    return this.dataSource;
  }
}
