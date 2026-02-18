import { Column, Entity, Index, ObjectIdColumn } from 'typeorm';
import { ObjectId } from 'mongodb';

@Entity('worker_locks')
@Index('IDX_WORKER_LOCKS_KEY_UNIQUE', ['key'], { unique: true })
export class WorkerLockEntity {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column()
  key!: string;

  @Column()
  lockedUntil!: Date;

  @Column()
  lockToken?: string;

  @Column()
  createdAt!: Date;

  @Column()
  updatedAt!: Date;
}
