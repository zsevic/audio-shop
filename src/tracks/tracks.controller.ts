import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Track } from '@prisma/client';

import { TrackResponseDto } from './dto/track-response.dto';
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
  @ApiOkResponse({
    description: 'All tracks from the catalog',
    type: TrackResponseDto,
    isArray: true,
  })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
  findAll(): Promise<Track[]> {
    return this.tracksService.findAll();
  }
}
