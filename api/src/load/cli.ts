import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { LoadService } from './load.service';

/** Ejecuta la carga inicial desde la terminal: npm run load */
async function main(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  try {
    const summary = await app.get(LoadService).run();
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
