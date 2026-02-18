import {
  BadRequestException,
  Injectable,
  UnauthorizedException
} from '@nestjs/common';
import { ObjectId } from 'mongodb';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UserEntity } from '../entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService
  ) {}

  /** Register a new user, enforce unique username, and issue JWT. */
  async register(dto: RegisterDto) {
    const usersRepository = this.databaseService.usersRepository;
    const normalizedUsername = dto.username.toLowerCase();
    const existingUser = await usersRepository.findOne({
      where: { username: normalizedUsername }
    });

    if (existingUser) {
      throw new BadRequestException('username already exists');
    }

    const now = new Date();
    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = usersRepository.create({
      username: normalizedUsername,
      passwordHash,
      createdAt: now
    });

    try {
      const insertResult = await usersRepository.insertOne(user);
      const createdUser = await usersRepository.findOneBy({
        _id: insertResult.insertedId
      });

      if (!createdUser) {
        throw new BadRequestException('failed to create user');
      }

      const token = await this.signToken(createdUser);
      return {
        accessToken: token,
        user: this.toUserResponse(createdUser)
      };
    } catch (error) {
      if (error instanceof Error && error.message.includes('E11000')) {
        throw new BadRequestException('username already exists');
      }
      throw error;
    }
  }

  /** Authenticate username/password and issue JWT on success. */
  async login(dto: LoginDto) {
    const usersRepository = this.databaseService.usersRepository;
    const normalizedUsername = dto.username.toLowerCase();
    const user = await usersRepository.findOne({
      where: { username: normalizedUsername }
    });

    if (!user) {
      throw new UnauthorizedException('invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedException('invalid credentials');
    }

    const token = await this.signToken(user);
    return {
      accessToken: token,
      user: this.toUserResponse(user)
    };
  }

  /** Return current user profile from JWT subject id. */
  async me(userId: string) {
    const usersRepository = this.databaseService.usersRepository;

    if (!ObjectId.isValid(userId)) {
      throw new UnauthorizedException('invalid user token');
    }

    const user = await usersRepository.findOneBy({
      _id: new ObjectId(userId)
    });

    if (!user) {
      throw new UnauthorizedException('user not found');
    }

    return this.toUserResponse(user);
  }

  /** Sign compact JWT token consumed by frontend auth interceptor. */
  private async signToken(user: UserEntity): Promise<string> {
    return this.jwtService.signAsync({
      sub: user._id.toHexString(),
      username: user.username
    });
  }

  /** Map DB user entity to safe API response payload. */
  private toUserResponse(user: UserEntity) {
    return {
      id: user._id.toHexString(),
      username: user.username,
      createdAt: user.createdAt
    };
  }
}
