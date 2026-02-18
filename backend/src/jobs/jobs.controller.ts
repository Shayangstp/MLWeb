import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser, JwtUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JobsService } from './jobs.service';

@UseGuards(JwtAuthGuard)
@Controller('api/jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @CurrentUser() user: JwtUser,
    @UploadedFile() file?: Express.Multer.File
  ) {
    if (!file) {
      throw new BadRequestException('file is required');
    }

    return this.jobsService.createQueuedJob({
      userId: user.sub,
      originalFilename: file.originalname,
      storedFilename: file.filename
    });
  }

  @Get()
  list(@CurrentUser() user: JwtUser) {
    return this.jobsService.listUserJobs(user.sub);
  }

  @Get(':id')
  getById(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.jobsService.getUserJobById(id, user.sub);
  }
}
