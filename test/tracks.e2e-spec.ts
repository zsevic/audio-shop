import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';

describe('Tracks (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /tracks returns 401 without Authorization header', () => {
    return request(app.getHttpServer()).get('/tracks').expect(401);
  });

  it('GET /tracks returns 401 with invalid Bearer token', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .set('Authorization', 'Bearer not-a-real-jwt')
      .expect(401);
  });


  it('GET /tracks returns 200 with JWT from seeded Chinook employee (Default1!)', async () => {
    const server = app.getHttpServer();
    const loginRes = await request(server)
      .post('/auth/login')
      .send({
        email: 'andrew@chinookcorp.com',
        password: 'Default1!',
      })
      .expect(200);

    const token = loginRes.body.accessToken as string;

    return request(server)
      .get('/tracks')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0]).toHaveProperty('TrackId');
      });
  });  it('GET /tracks returns 200 and a non-empty array with valid Bearer token', async () => {
    const email = `tracks-${Date.now()}@example.com`;
    const password = 'Str0ng!';
    const server = app.getHttpServer();

    await request(server)
      .post('/auth/signup')
      .send({
        email,
        password,
        firstName: 'T',
        lastName: 'U',
      })
      .expect(201);

    const loginRes = await request(server)
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    const token = loginRes.body.accessToken as string;

    return request(server)
      .get('/tracks')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0]).toHaveProperty('TrackId');
        expect(res.body[0]).toHaveProperty('Name');
      });
  });
});