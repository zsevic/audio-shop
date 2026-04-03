import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { SignupDto } from './dto/signup.dto';
import { SignupResponseDto } from './dto/signup-response.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register a new employee',
    description:
      'Creates an employee account with a bcrypt-hashed password. Email must be unique (case-insensitive).',
  })
  @ApiCreatedResponse({
    description: 'Employee created',
    type: SignupResponseDto,
  })
  @ApiConflictResponse({
    description: 'Email already registered',
  })
  @ApiBadRequestResponse({
    description:
      'Validation failed (email format, password rules, field length)',
  })
  async signup(@Body() dto: SignupDto): Promise<SignupResponseDto> {
    return this.authService.signup(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Log in as employee',
    description:
      'Returns a JWT when email and password match a registered employee. Use the token as Bearer authentication on protected routes.',
  })
  @ApiOkResponse({
    description: 'JWT issued',
    type: LoginResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Unknown email or wrong password',
  })
  @ApiBadRequestResponse({
    description: 'Validation failed (email format, missing fields)',
  })
  async login(@Body() dto: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(dto);
  }
}