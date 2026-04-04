import { ApiProperty } from '@nestjs/swagger';

/** Mirrors persisted Track rows returned by GET /tracks. */
export class TrackResponseDto {
  @ApiProperty({ example: 1 })
  TrackId: number;

  @ApiProperty({ example: 'For Those About To Rock (We Salute You)' })
  Name: string;

  @ApiProperty({ example: 1, nullable: true })
  AlbumId: number | null;

  @ApiProperty({ example: 1 })
  MediaTypeId: number;

  @ApiProperty({ example: 1, nullable: true })
  GenreId: number | null;

  @ApiProperty({
    example: 'Angus Young, Malcolm Young, Brian Johnson',
    nullable: true,
  })
  Composer: string | null;

  @ApiProperty({ example: 343719 })
  Milliseconds: number;

  @ApiProperty({ example: 11170334, nullable: true })
  Bytes: number | null;

  @ApiProperty({
    example: 0.99,
    description:
      'Unit price; Prisma Decimal serializes as string or number in JSON depending on client settings.',
    type: 'number',
  })
  UnitPrice: unknown;
}
