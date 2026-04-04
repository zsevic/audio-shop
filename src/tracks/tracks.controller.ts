import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Track } from '@prisma/client';

import { TracksService } from './tracks.service';

@ApiTags('tracks')
@ApiBearerAuth('JWT-auth')
@UseGuards(AuthGuard('jwt'))
@Controller('tracks')
export class TracksController {
  constructor(private readonly tracksService: TracksService) {}

  @Get()
  @ApiOperation({
    summary: 'List all tracks',
    description: 'Requires a valid employee JWT (Bearer).',
  })
  @ApiResponse({ status: 200, description: 'All tracks from the catalog' })
  @ApiResponse({ status: 401, description: 'Missing or invalid JWT' })
  findAll(): Promise<Track[]> {
    return this.tracksService.findAll();
  }
}