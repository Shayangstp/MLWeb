export class UploadJobResponseDto {
  id!: string;
  userId!: string;
  originalFilename!: string;
  storedFilename!: string;
  status!: string;
  attempts!: number;
  maxAttempts!: number;
  createdAt!: Date;
  updatedAt!: Date;
  startedAt?: Date;
  completedAt?: Date;
  lastError?: string;
}
