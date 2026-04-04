import { Test, TestingModule } from '@nestjs/testing';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  const signup = jest.fn();
  const login = jest.fn();

  beforeEach(async () => {
    signup.mockResolvedValue({
      employeeId: 1,
      email: 'a@b.com',
      firstName: 'Jane',
      lastName: 'Doe',
    });
    login.mockResolvedValue({ accessToken: 'jwt' });

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: { signup, login } }],
    }).compile();

    controller = module.get(AuthController);
  });

  it('signup calls AuthService.signup', async () => {
    const dto = {
      email: 'a@b.com',
      password: 'Default1!',
      firstName: 'Jane',
      lastName: 'Doe',
    };

    await controller.signup(dto);

    expect(signup).toHaveBeenCalledWith(dto);
  });

  it('login calls AuthService.login', async () => {
    const dto = { email: 'a@b.com', password: 'Default1!' };

    await controller.login(dto);

    expect(login).toHaveBeenCalledWith(dto);
  });
});