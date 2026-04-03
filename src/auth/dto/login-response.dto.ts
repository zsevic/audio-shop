import { ApiProperty } from '@nestjs/swagger';

export class LoginResponseDto {
  @ApiProperty({
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImlhdCI6MTYxNjE2MTYxNn0.signature',
    description:
      'JWT for authenticated requests (Authorization: Bearer <token>).',
  })
  accessToken: string;
}