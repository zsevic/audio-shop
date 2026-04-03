import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const PASSWORD_PATTERN =
  /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{6,}$/;

export class SignupDto {
  @ApiProperty({
    example: 'jane.doe@company.com',
    description: 'Work email; stored lowercased for lookups.',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'Str0ng!',
    description:
      'Minimum 6 characters, at least one uppercase letter, at least one special (non-alphanumeric) character.',
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  @Matches(PASSWORD_PATTERN, {
    message:
      'password must include at least one uppercase letter and one special character',
  })
  password: string;

  @ApiProperty({ example: 'Jane', maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  firstName: string;

  @ApiProperty({ example: 'Doe', maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  lastName: string;
}
