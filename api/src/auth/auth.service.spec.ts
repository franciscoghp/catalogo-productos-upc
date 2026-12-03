import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { hashSync } from 'bcryptjs';
import { Repository } from 'typeorm';
import { User, UserRole } from '../database/entities/user.entity';
import { AuthService } from './auth.service';
import { buildJwtOptions } from './jwt.options';

const admin: User = {
  id: 1,
  username: 'admin@prueba.local',
  passwordHash: hashSync('Admin123!', 4),
  role: UserRole.ADMIN,
};

function createService(expiresIn: string) {
  const users = {
    findOneBy: ({ username }: { username: string }) =>
      Promise.resolve(username === admin.username ? admin : null),
  } as unknown as Repository<User>;
  const jwt = new JwtService(
    buildJwtOptions(
      new ConfigService({
        JWT_SECRET: 'secreto-de-prueba',
        JWT_EXPIRES_IN: expiresIn,
      }),
    ),
  );
  return { service: new AuthService(users, jwt), jwt };
}

describe('AuthService.login', () => {
  const credentials = { username: admin.username, password: 'Admin123!' };

  it('devuelve un JWT HS256 con el rol y expiración', async () => {
    const { service, jwt } = createService('8h');
    const { accessToken } = await service.login(credentials);

    const decoded = jwt.decode<{
      header: { alg: string };
      payload: { role: string; iat: number; exp: number };
    }>(accessToken, { complete: true });

    expect(decoded.header.alg).toBe('HS256');
    expect(decoded.payload.role).toBe('admin');
    expect(decoded.payload.exp - decoded.payload.iat).toBe(8 * 3600);
  });

  it('no pone expiración si JWT_EXPIRES_IN está vacío', async () => {
    const { service, jwt } = createService('');
    const { accessToken } = await service.login(credentials);

    expect(jwt.decode(accessToken)).not.toHaveProperty('exp');
  });

  it.each([
    ['un usuario inexistente', 'nadie@prueba.local', 'Admin123!'],
    ['una contraseña incorrecta', admin.username, 'otra'],
  ])('responde el mismo 401 ante %s', async (_case, username, password) => {
    const { service } = createService('8h');

    await expect(service.login({ username, password })).rejects.toThrow(
      new UnauthorizedException('Credenciales inválidas'),
    );
  });
});
