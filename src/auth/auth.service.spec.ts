import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('$2b$10$hashed'),
  compare: jest.fn(),
}));

/**
 * Assignment / SignupDto rules: >=6 characters, >=1 uppercase letter, >=1 special (non-alphanumeric).
 * Same shape as the seeded default in migrations (Default1!).
 */
const COMPLIANT_PASSWORD = 'Default1!';
/** Same rule shape, different value — used when testing bcrypt mismatch (not weak-password rejection). */
const OTHER_COMPLIANT_PASSWORD = 'Other1!';

const prismaMock = {
  employee: {
    findFirst: jest.fn(),
    create: jest.fn(),
  },
};

const jwtMock = {
  signAsync: jest.fn().mockResolvedValue('mock.jwt.token'),
};

describe('AuthService', () => {
  let service: AuthService;

  const dto: SignupDto = {
    email: 'new.user@example.com',
    password: COMPLIANT_PASSWORD,
    firstName: 'Jane',
    lastName: 'Doe',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    jwtMock.signAsync.mockResolvedValue('mock.jwt.token');
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  describe('signup', () => {
    it('hashes password and creates employee when email is free', async () => {
      prismaMock.employee.findFirst.mockResolvedValue(null);
      prismaMock.employee.create.mockResolvedValue({
        EmployeeId: 42,
        Email: 'new.user@example.com',
        FirstName: 'Jane',
        LastName: 'Doe',
      });

      const result = await service.signup(dto);

      expect(result).toEqual({
        employeeId: 42,
        email: 'new.user@example.com',
        firstName: 'Jane',
        lastName: 'Doe',
      });
      expect(bcrypt.hash).toHaveBeenCalledWith(COMPLIANT_PASSWORD, 10);
      expect(prismaMock.employee.create).toHaveBeenCalledWith({
        data: {
          FirstName: 'Jane',
          LastName: 'Doe',
          Email: 'new.user@example.com',
          PasswordHash: '$2b$10$hashed',
        },
        select: {
          EmployeeId: true,
          Email: true,
          FirstName: true,
          LastName: true,
        },
      });
    });

    it('throws ConflictException when email already exists', async () => {
      prismaMock.employee.findFirst.mockResolvedValue({ EmployeeId: 1 });

      await expect(service.signup(dto)).rejects.toThrow(ConflictException);
      expect(prismaMock.employee.create).not.toHaveBeenCalled();
      expect(bcrypt.hash).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      email: 'user@example.com',
      password: COMPLIANT_PASSWORD,
    };

    it('returns accessToken when credentials match', async () => {
      prismaMock.employee.findFirst.mockResolvedValue({
        EmployeeId: 7,
        Email: 'user@example.com',
        PasswordHash: 'stored-hash',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      jwtMock.signAsync.mockResolvedValue('signed-jwt');

      const result = await service.login(loginDto);

      expect(result).toEqual({ accessToken: 'signed-jwt' });
      expect(bcrypt.compare).toHaveBeenCalledWith(
        COMPLIANT_PASSWORD,
        'stored-hash',
      );
      expect(jwtMock.signAsync).toHaveBeenCalledWith({
        sub: 7,
        email: 'user@example.com',
      });
    });

    it('throws UnauthorizedException when email not found', async () => {
      prismaMock.employee.findFirst.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(jwtMock.signAsync).not.toHaveBeenCalled();
    });

    it('throws UnauthorizedException when password does not match (bcrypt rejects)', async () => {
      prismaMock.employee.findFirst.mockResolvedValue({
        EmployeeId: 7,
        Email: 'user@example.com',
        PasswordHash: 'stored-hash',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const wrongPasswordDto: LoginDto = {
        ...loginDto,
        password: OTHER_COMPLIANT_PASSWORD,
      };

      await expect(service.login(wrongPasswordDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(bcrypt.compare).toHaveBeenCalledWith(
        OTHER_COMPLIANT_PASSWORD,
        'stored-hash',
      );
      expect(jwtMock.signAsync).not.toHaveBeenCalled();
    });
  });
});