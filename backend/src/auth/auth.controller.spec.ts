import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let mockAuthService: jest.Mocked<Pick<AuthService, 'register' | 'login' | 'me'>>;

  const user = { id: 'user-id', username: 'alice', createdAt: new Date() };
  const authResponse = { accessToken: 'jwt.token', user };

  beforeEach(async () => {
    mockAuthService = {
      register: jest.fn().mockResolvedValue(authResponse),
      login: jest.fn().mockResolvedValue(authResponse),
      me: jest.fn().mockResolvedValue(user)
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }]
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(AuthController);
  });

  afterEach(() => jest.clearAllMocks());

  describe('register', () => {
    it('delegates to AuthService.register and returns its result', async () => {
      const dto = { username: 'alice', password: 'secret1' };

      const result = await controller.register(dto);

      expect(mockAuthService.register).toHaveBeenCalledWith(dto);
      expect(result).toBe(authResponse);
    });
  });

  describe('login', () => {
    it('delegates to AuthService.login and returns its result', async () => {
      const dto = { username: 'alice', password: 'secret1' };

      const result = await controller.login(dto);

      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
      expect(result).toBe(authResponse);
    });
  });

  describe('me', () => {
    it('passes user.sub to AuthService.me', async () => {
      const jwtUser = { sub: 'user-id', username: 'alice' };

      await controller.me(jwtUser);

      expect(mockAuthService.me).toHaveBeenCalledWith('user-id');
    });

    it('returns the user profile from AuthService.me', async () => {
      const jwtUser = { sub: 'user-id', username: 'alice' };

      const result = await controller.me(jwtUser);

      expect(result).toBe(user);
    });
  });
});
