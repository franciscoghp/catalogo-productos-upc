import {
  Controller,
  Delete,
  Get,
  INestApplication,
  Post,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { UserRole } from '../../database/entities/user.entity';
import { AllowBodyToken } from '../decorators/allow-body-token.decorator';
import { Public } from '../decorators/public.decorator';
import { Roles } from '../decorators/roles.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

@Controller('demo')
class DemoController {
  @Public()
  @Get('open')
  open() {
    return 'ok';
  }

  @Get()
  read() {
    return 'ok';
  }

  @Roles(UserRole.ADMIN)
  @Post()
  create() {
    return 'ok';
  }

  @Roles(UserRole.ADMIN)
  @Delete()
  remove() {
    return 'ok';
  }

  @Roles(UserRole.ADMIN)
  @AllowBodyToken()
  @Get('delete')
  removeByGet() {
    return 'ok';
  }
}

const jwt = new JwtService({ secret: 'secreto-del-servidor' });
const tokenFor = (role: UserRole, secret?: string) =>
  jwt.sign({ sub: 1, username: 'x', role }, secret ? { secret } : {});
const admin = tokenFor(UserRole.ADMIN);
const manager = tokenFor(UserRole.MANAGER);

async function createApp(env: Record<string, string> = {}) {
  const module = await Test.createTestingModule({
    controllers: [DemoController],
    providers: [
      { provide: JwtService, useValue: jwt },
      { provide: ConfigService, useValue: new ConfigService(env) },
      { provide: APP_GUARD, useClass: JwtAuthGuard },
      { provide: APP_GUARD, useClass: RolesGuard },
    ],
  }).compile();
  const app = module.createNestApplication<INestApplication<App>>();
  await app.init();
  return app;
}

describe('autenticación y permisos por rol', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());
  const bearer = (token: string) => `Bearer ${token}`;

  beforeAll(async () => {
    app = await createApp();
  });
  afterAll(() => app.close());

  it('permite sin token solo las rutas públicas', async () => {
    await http().get('/demo/open').expect(200);
    await http().get('/demo').expect(401);
  });

  it('rechaza un token firmado con otro secreto aunque se envíe en el header', async () => {
    await http()
      .get('/demo')
      .set('Authorization', bearer(tokenFor(UserRole.ADMIN, 'hola')))
      .set('X-Jwt-Secret', 'hola')
      .expect(401);
  });

  it('deja consultar al manager', async () => {
    await http().get('/demo').set('Authorization', bearer(manager)).expect(200);
  });

  it('responde 403 al manager que intenta modificar', async () => {
    const auth = bearer(manager);
    await http().post('/demo').set('Authorization', auth).expect(403);
    await http().delete('/demo').set('Authorization', auth).expect(403);
    await http().get('/demo/delete').set('Authorization', auth).expect(403);
  });

  it('acepta el token en el body solo para escribir', async () => {
    await http().post('/demo').send({ token: admin }).expect(201);
    await http().delete('/demo').send({ token: admin }).expect(200);
    await http().get('/demo/delete').send({ token: admin }).expect(200);
    await http().get('/demo').send({ token: admin }).expect(401);
  });

  it('el header tiene prioridad sobre el body', async () => {
    await http()
      .post('/demo')
      .set('Authorization', 'Bearer basura')
      .send({ token: admin })
      .expect(401);
  });

  it('permite apagar el token en el body', async () => {
    const strict = await createApp({ ALLOW_BODY_TOKEN: 'false' });
    await request(strict.getHttpServer())
      .post('/demo')
      .send({ token: admin })
      .expect(401);
    await strict.close();
  });
});
