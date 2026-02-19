import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DataSource, MongoRepository } from "typeorm";
import { UserEntity } from "../entities/user.entity";
import { JobEntity } from "../entities/job.entity";
import { WorkerLockEntity } from "../entities/worker-lock.entity";

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  // shared TypeORM data source
  private dataSource!: DataSource;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const mongoUri = this.configService.get<string>("MONGO_URI", "mongodb://localhost:27017/mlweb");
    const nodeEnv = this.configService.get<string>("NODE_ENV", "development");
    const dbSynchronize = this.configService.get<string>("DB_SYNCHRONIZE", "false");
    const shouldSynchronize = nodeEnv !== "production" && dbSynchronize === "true";

    // mongo connection
    this.dataSource = new DataSource({
      type: "mongodb",
      url: mongoUri,
      entities: [UserEntity, JobEntity, WorkerLockEntity],
      synchronize: shouldSynchronize,
    });

    await this.dataSource.initialize();
  }

  async onModuleDestroy() {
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
