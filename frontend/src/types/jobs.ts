export interface Job {
  id: string;
  userId: string;
  originalFilename: string;
  storedFilename: string;
  status: 'queued' | 'processing' | 'succeeded' | 'failed';
  attempts: number;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
  lastError?: string;
}
