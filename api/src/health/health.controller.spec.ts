import { ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { HealthController } from './health.controller';

const controllerWith = (query: () => Promise<unknown>) =>
  new HealthController({ query } as unknown as DataSource);

describe('GET /health', () => {
  it('informa que la API y la base responden', async () => {
    const report = await controllerWith(() => Promise.resolve()).check();

    expect(report).toMatchObject({ status: 'ok', api: 'up', database: 'up' });
  });

  it('responde 503 si la base no contesta', async () => {
    const controller = controllerWith(() => Promise.reject(new Error('caída')));
    const error = await controller.check().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    expect((error as ServiceUnavailableException).getResponse()).toMatchObject({
      status: 'error',
      database: 'down',
    });
  });
});
