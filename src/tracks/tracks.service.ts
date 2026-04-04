import { Injectable } from '@nestjs/common';
import { Track } from '@prisma/client';

import { PrismaService } from '../prisma.service';

@Injectable()
export class TracksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Track[]> {
    return this.prisma.track.findMany({
      orderBy: { TrackId: 'asc' },
    });
  }
}