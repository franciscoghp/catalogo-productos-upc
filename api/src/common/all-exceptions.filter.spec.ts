import {
  Controller,
  Get,
  INestApplication,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AllExceptionsFilter } from './all-exceptions.filter';

@Controller()
class FailingController {
  @Get('boom')
  boom() {
    throw new Error('relation "secreta" does not exist');
  }

  @Get('missing')
  missing() {
    throw new NotFoundException('No existe');
  }
}

describe('AllExceptionsFilter', () => {
  it('oculta el detalle técnico y lo deja en el log', async () => {
    const log = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    const module = await Test.createTestingModule({
      controllers: [FailingController],
      providers: [{ provide: APP_FILTER, useClass: AllExceptionsFilter }],
    }).compile();
    const app = module.createNestApplication<INestApplication<App>>();
    await app.init();

    const response = await request(app.getHttpServer())
      .get('/boom')
      .expect(500);
    const body = response.body as Record<string, string>;
    const { errorId } = body;
    expect(body).toEqual({
      statusCode: 500,
      message: 'Error interno del servidor',
      errorId,
    });
    expect(log.mock.calls[0][0]).toContain(errorId);
    expect(log.mock.calls[0][0]).toContain('secreta');

    await request(app.getHttpServer()).get('/missing').expect(404, {
      statusCode: 404,
      message: 'No existe',
      error: 'Not Found',
    });
    await app.close();
  });
});
