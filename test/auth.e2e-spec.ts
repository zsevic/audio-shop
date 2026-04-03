import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';

describe('Auth signup (e2e)', () => {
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

  it('POST /auth/signup returns 201 with valid payload', () => {
    const email = `e2e-${Date.now()}@example.com`;
    return request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        email,
        password: 'Str0ng!',
        firstName: 'E2e',
        lastName: 'User',
      })
      .expect(201)
      .expect((res) => {
        expect(res.body).toMatchObject({
          email,
          firstName: 'E2e',
          lastName: 'User',
        });
        expect(typeof res.body.employeeId).toBe('number');
      });
  });

  it('POST /auth/signup returns 400 for invalid password', () => {
    return request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        email: `bad-pw-${Date.now()}@example.com`,
        password: 'weak',
        firstName: 'A',
        lastName: 'B',
      })
      .expect(400);
  });

  it('POST /auth/signup returns 409 when email already exists', async () => {
    const email = `dup-${Date.now()}@example.com`;
    const server = app.getHttpServer();

    await request(server)
      .post('/auth/signup')
      .send({
        email,
        password: 'Str0ng!',
        firstName: 'First',
        lastName: 'User',
      })
      .expect(201);

    return request(server)
      .post('/auth/signup')
      .send({
        email,
        password: 'Str0ng!',
        firstName: 'Second',
        lastName: 'User',
      })
      .expect(409);
  });
});