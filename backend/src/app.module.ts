import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { JobsModule } from './jobs/jobs.module';
import { WorkerModule } from './worker/worker.module';
import { DatabaseModule } from './database/database.module';
import { DocsController } from './docs/docs.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule, AuthModule, JobsModule, WorkerModule],
  controllers: [DocsController]
})
export class AppModule {}
