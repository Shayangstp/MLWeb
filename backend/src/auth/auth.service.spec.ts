import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { ObjectId } from 'mongodb';
import { DatabaseService } from '../database/database.service';
import { AuthService } from './auth.service';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let mockUsersRepo: jest.Mocked<{
    findOne: jest.Mock;
    findOneBy: jest.Mock;
    insertOne: jest.Mock;
    create: jest.Mock;
  }>;
  let mockJwtService: { signAsync: jest.Mock };

  const makeUser = (overrides: Record<string, unknown> = {}) => ({
    _id: new ObjectId(),
    username: 'testuser',
    passwordHash: '$2b$10$hashed',
    createdAt: new Date('2024-01-01'),
    ...overrides
  });

  beforeEach(async () => {
    mockUsersRepo = {
      findOne: jest.fn(),
      findOneBy: jest.fn(),
      insertOne: jest.fn(),
      create: jest.fn()
    };

    mockJwtService = { signAsync: jest.fn().mockResolvedValue('mock.jwt.token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DatabaseService, useValue: { usersRepository: mockUsersRepo } },
        { provide: JwtService, useValue: mockJwtService }
      ]
    }).compile();

    service = module.get(AuthService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('register', () => {
    it('normalizes username to lowercase before lookup and save', async () => {
      const user = makeUser({ username: 'testuser' });
      mockUsersRepo.findOne.mockResolvedValue(null);
      mockUsersRepo.create.mockReturnValue(user);
      mockUsersRepo.insertOne.mockResolvedValue({ insertedId: user._id });
      mockUsersRepo.findOneBy.mockResolvedValue(user);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');

      await service.register({ username: 'TESTUSER', password: 'password1' });

      expect(mockUsersRepo.findOne).toHaveBeenCalledWith({ where: { username: 'testuser' } });
    });

    it('throws BadRequestException when username already exists in pre-check', async () => {
      mockUsersRepo.findOne.mockResolvedValue(makeUser());

      await expect(service.register({ username: 'testuser', password: 'password1' })).rejects.toThrow(
        new BadRequestException('username already exists')
      );
    });

    it('throws BadRequestException on E11000 duplicate key error from DB', async () => {
      mockUsersRepo.findOne.mockResolvedValue(null);
      mockUsersRepo.create.mockReturnValue({});
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      mockUsersRepo.insertOne.mockRejectedValue(new Error('E11000 duplicate key error collection'));

      await expect(service.register({ username: 'testuser', password: 'password1' })).rejects.toThrow(
        new BadRequestException('username already exists')
      );
    });

    it('hashes password before persisting', async () => {
      const user = makeUser();
      mockUsersRepo.findOne.mockResolvedValue(null);
      mockUsersRepo.create.mockReturnValue(user);
      mockUsersRepo.insertOne.mockResolvedValue({ insertedId: user._id });
      mockUsersRepo.findOneBy.mockResolvedValue(user);
      (bcrypt.hash as jest.Mock).mockResolvedValue('$2b$10$hashed');

      await service.register({ username: 'testuser', password: 'password1' });

      expect(bcrypt.hash).toHaveBeenCalledWith('password1', 10);
      const savedUser = mockUsersRepo.create.mock.calls[0][0] as { passwordHash: string };
      expect(savedUser.passwordHash).toBe('$2b$10$hashed');
    });

    it('returns accessToken and user response shape on success', async () => {
      const user = makeUser();
      mockUsersRepo.findOne.mockResolvedValue(null);
      mockUsersRepo.create.mockReturnValue(user);
      mockUsersRepo.insertOne.mockResolvedValue({ insertedId: user._id });
      mockUsersRepo.findOneBy.mockResolvedValue(user);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');

      const result = await service.register({ username: 'testuser', password: 'password1' });

      expect(result).toEqual({
        accessToken: 'mock.jwt.token',
        user: { id: user._id.toHexString(), username: user.username, createdAt: user.createdAt }
      });
    });

    it('throws BadRequestException when created user cannot be retrieved', async () => {
      mockUsersRepo.findOne.mockResolvedValue(null);
      mockUsersRepo.create.mockReturnValue({});
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      mockUsersRepo.insertOne.mockResolvedValue({ insertedId: new ObjectId() });
      mockUsersRepo.findOneBy.mockResolvedValue(null);

      await expect(service.register({ username: 'testuser', password: 'password1' })).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('login', () => {
    it('normalizes username to lowercase before lookup', async () => {
      const user = makeUser({ username: 'testuser' });
      mockUsersRepo.findOne.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      await service.login({ username: 'TESTUSER', password: 'password1' });

      expect(mockUsersRepo.findOne).toHaveBeenCalledWith({ where: { username: 'testuser' } });
    });

    it('throws UnauthorizedException when user is not found', async () => {
      mockUsersRepo.findOne.mockResolvedValue(null);

      await expect(service.login({ username: 'ghost', password: 'password1' })).rejects.toThrow(
        new UnauthorizedException('invalid credentials')
      );
    });

    it('throws UnauthorizedException when password does not match', async () => {
      mockUsersRepo.findOne.mockResolvedValue(makeUser());
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login({ username: 'testuser', password: 'wrongpass' })).rejects.toThrow(
        new UnauthorizedException('invalid credentials')
      );
    });

    it('returns accessToken and user response on valid credentials', async () => {
      const user = makeUser();
      mockUsersRepo.findOne.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login({ username: 'testuser', password: 'password1' });

      expect(result).toEqual({
        accessToken: 'mock.jwt.token',
        user: { id: user._id.toHexString(), username: user.username, createdAt: user.createdAt }
      });
    });
  });

  describe('me', () => {
    it('throws UnauthorizedException for a non-ObjectId userId', async () => {
      await expect(service.me('not-a-valid-object-id')).rejects.toThrow(
        new UnauthorizedException('invalid user token')
      );
    });

    it('throws UnauthorizedException when user record no longer exists', async () => {
      const id = new ObjectId();
      mockUsersRepo.findOneBy.mockResolvedValue(null);

      await expect(service.me(id.toHexString())).rejects.toThrow(
        new UnauthorizedException('user not found')
      );
    });

    it('returns user response for a valid userId', async () => {
      const user = makeUser();
      mockUsersRepo.findOneBy.mockResolvedValue(user);

      const result = await service.me(user._id.toHexString());

      expect(result).toEqual({
        id: user._id.toHexString(),
        username: user.username,
        createdAt: user.createdAt
      });
    });
  });
});
