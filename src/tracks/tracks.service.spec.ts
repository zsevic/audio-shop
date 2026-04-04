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
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TracksService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get(TracksService);
  });

  it('findAll returns tracks from Prisma ordered by TrackId ascending', async () => {
    const rows = [{ TrackId: 1, Name: 'Test' }];
    prismaMock.track.findMany.mockResolvedValue(rows);

    await expect(service.findAll()).resolves.toEqual(rows);
    expect(prismaMock.track.findMany).toHaveBeenCalledTimes(1);
    expect(prismaMock.track.findMany).toHaveBeenCalledWith({
      orderBy: { TrackId: 'asc' },
    });
  });
});