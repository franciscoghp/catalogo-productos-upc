import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { configureApp } from '../app.setup';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '../database/entities/user.entity';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

/** Rutas reales de productos con sus decoradores; solo se simula el servicio. */
describe('rutas de productos', () => {
  const jwt = new JwtService({ secret: 'secreto-de-prueba' });
  const bearer = (role: UserRole) =>
    `Bearer ${jwt.sign({ sub: 1, username: `${role}@prueba.local`, role })}`;
  const admin = bearer(UserRole.ADMIN);
  const manager = bearer(UserRole.MANAGER);
  const valid = {
    upcCode: '012345678905',
    categoryCode: 'LAC',
    subCategoryCode: 'LAC-LEC',
  };
  const service = {
    findAll: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue({ id: 1 }),
    create: jest.fn().mockResolvedValue({ id: 120 }),
    update: jest.fn().mockResolvedValue({ id: 1 }),
    remove: jest.fn().mockResolvedValue({ message: 'ok' }),
  };
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        { provide: ProductsService, useValue: service },
        { provide: JwtService, useValue: jwt },
        { provide: ConfigService, useValue: new ConfigService({}) },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
    }).compile();
    app = module.createNestApplication<INestApplication<App>>();
    configureApp(app);
    await app.init();
  });
  afterAll(() => app.close());
  beforeEach(() => jest.clearAllMocks());

  it('exige token para consultar', async () => {
    await http().get('/products').expect(401);
    await http().get('/products/1').expect(401);
  });

  it.each([UserRole.ADMIN, UserRole.MANAGER])('deja consultar a %s', (role) =>
    http().get('/products/1').set('Authorization', bearer(role)).expect(200),
  );

  it.each([
    ['post', '/products'],
    ['put', '/products/1'],
    ['delete', '/products/1'],
    ['get', '/products/1/delete'],
  ] as const)('responde 403 al manager en %s %s', async (method, path) => {
    await http()
      [method](path)
      .set('Authorization', manager)
      .send(valid)
      .expect(403);
    expect(service.create).not.toHaveBeenCalled();
    expect(service.update).not.toHaveBeenCalled();
    expect(service.remove).not.toHaveBeenCalled();
  });

  it('responde 400 indicando los campos obligatorios', async () => {
    const response = await http()
      .post('/products')
      .set('Authorization', admin)
      .send({})
      .expect(400);

    expect((response.body as { message: string[] }).message).toEqual([
      'upcCode es obligatorio',
      'categoryCode es obligatorio',
      'subCategoryCode es obligatorio',
    ]);
  });

  it('crea con el usuario del token, no con el del body', async () => {
    await http()
      .post('/products')
      .set('Authorization', admin)
      .send({ ...valid, addedBy: 'intruso' })
      .expect(201);

    expect(service.create).toHaveBeenCalledWith(valid, 'admin@prueba.local');
  });

  it('elimina por el GET del enunciado con el token en el body', async () => {
    await http()
      .get('/products/7/delete')
      .send({ token: admin.replace('Bearer ', '') })
      .expect(200);

    expect(service.remove).toHaveBeenCalledWith(7);
  });

  it('rechaza un id que no es un número', () =>
    http().get('/products/abc').set('Authorization', admin).expect(400));
});
