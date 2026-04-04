import { Test, TestingModule } from '@nestjs/testing';

import { PrismaService } from '../prisma.service';
import { TracksService } from './tracks.service';

describe('TracksService', () => {
  let service: TracksService;

  const prismaMock = {
    track: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TracksService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(TracksService);
  });

  it('returns tracks from Prisma ordered by TrackId', async () => {
    const rows = [{ TrackId: 1, Name: 't' } as any];
    prismaMock.track.findMany.mockResolvedValue(rows);

    await expect(service.findAll()).resolves.toBe(rows);
    expect(prismaMock.track.findMany).toHaveBeenCalledWith({
      orderBy: { TrackId: 'asc' },
    });
  });
});