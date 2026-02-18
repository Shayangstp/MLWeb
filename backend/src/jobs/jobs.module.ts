import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uploadPath = configService.get<string>('UPLOADS_DIR', '/uploads');
        mkdirSync(uploadPath, { recursive: true });

        return {
          storage: diskStorage({
            destination: uploadPath,
            filename: (_req, file, cb) => {
              const ext = extname(file.originalname);
              cb(null, `${randomUUID()}${ext}`);
            }
          }),
          limits: {
            fileSize: 25 * 1024 * 1024
          }
        };
      }
    })
  ],
  providers: [JobsService],
  controllers: [JobsController],
  exports: [JobsService]
})
export class JobsModule {}
