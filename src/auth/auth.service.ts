import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma.service';
import { SignupDto } from './dto/signup.dto';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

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
}