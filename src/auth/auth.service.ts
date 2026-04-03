import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

const BCRYPT_ROUNDS = 10;

export type JwtEmployeePayload = {
  sub: number;
  email: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const existing = await this.prisma.employee.findFirst({
      where: {
        Email: {
          equals: dto.email,
          mode: 'insensitive',
        },
      },
      select: { EmployeeId: true },
    });

    if (existing) {
      throw new ConflictException('An employee with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const employee = await this.prisma.employee.create({
      data: {
        FirstName: dto.firstName,
        LastName: dto.lastName,
        Email: dto.email,
        PasswordHash: passwordHash,
      },
      select: {
        EmployeeId: true,
        Email: true,
        FirstName: true,
        LastName: true,
      },
    });

    return {
      employeeId: employee.EmployeeId,
      email: employee.Email as string,
      firstName: employee.FirstName,
      lastName: employee.LastName,
    };
  }

  async login(dto: LoginDto) {
    const employee = await this.prisma.employee.findFirst({
      where: {
        Email: {
          equals: dto.email,
          mode: 'insensitive',
        },
      },
      select: {
        EmployeeId: true,
        Email: true,
        PasswordHash: true,
      },
    });

    if (!employee) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const ok = await bcrypt.compare(dto.password, employee.PasswordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtEmployeePayload = {
      sub: employee.EmployeeId,
      email: employee.Email as string,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
    };
  }
}