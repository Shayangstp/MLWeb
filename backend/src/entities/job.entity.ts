import { Column, Entity, Index, ObjectIdColumn } from 'typeorm';
import { ObjectId } from 'mongodb';

export type JobStatus = 'queued' | 'processing' | 'succeeded' | 'failed';

@Entity('jobs')
@Index('IDX_JOBS_USER_CREATED_AT_DESC', () => ({ userId: 1, createdAt: -1 }))
@Index('IDX_JOBS_STATUS_CREATED_AT', ['status', 'createdAt'])
@Index('IDX_JOBS_LOCK_UNTIL', ['lockUntil'])
export class JobEntity {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column()
  userId!: string;

  @Column()
  originalFilename!: string;

  @Column()
  storedFilename!: string;

  @Column()
  status!: JobStatus;

  @Column()
  attempts!: number;

  @Column()
  maxAttempts!: number;

  @Column()
  createdAt!: Date;

  @Column()
  updatedAt!: Date;

  @Column()
  startedAt?: Date;

  @Column()
  completedAt?: Date;

  @Column()
  lockUntil?: Date;

  @Column()
  lockToken?: string;

  @Column()
  lastError?: string;
}
