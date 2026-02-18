import { Column, Entity, Index, ObjectIdColumn } from 'typeorm';
import { ObjectId } from 'mongodb';

@Entity('users')
@Index('IDX_USERS_USERNAME_UNIQUE', ['username'], { unique: true })
export class UserEntity {
  @ObjectIdColumn()
  _id!: ObjectId;

  @Column()
  username!: string;

  @Column()
  passwordHash!: string;

  @Column()
  createdAt!: Date;
}
