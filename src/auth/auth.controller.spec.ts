import { Test, TestingModule } from '@nestjs/testing';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const signupResult = {
    employeeId: 1,
    email: 'a@b.com',
    firstName: 'Jane',
    lastName: 'Doe',
  };

  const loginResult = { accessToken: 'jwt' };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
    })
      .useMocker((token) => {
        if (token === AuthService) {
          return {
            signup: jest.fn().mockResolvedValue(signupResult),
            login: jest.fn().mockResolvedValue(loginResult),
          };
        }
      })
      .compile();

    controller = module.get(AuthController);
  });

  it('returns created employee payload from AuthService', async () => {
    const dto = {
      email: 'a@b.com',
      password: 'Str0ng!',
      firstName: 'Jane',
      lastName: 'Doe',
    };

    await expect(controller.signup(dto)).resolves.toEqual(signupResult);
  });

  it('returns accessToken from AuthService on login', async () => {
    await expect(
      controller.login({ email: 'a@b.com', password: 'x' }),
    ).resolves.toEqual(loginResult);
  });
});