import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma.service';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('$2b$10$hashed'),
  compare: jest.fn(),
}));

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
    password: 'Str0ng!',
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
    expect(bcrypt.hash).toHaveBeenCalledWith('Str0ng!', 10);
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