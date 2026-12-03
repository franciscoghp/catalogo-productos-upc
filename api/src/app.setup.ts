import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Configuración HTTP de la aplicación. */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);

  // El enunciado pide aceptar cualquier origen. El token no viaja en cookies,
  // así que otro sitio no puede usar la sesión. Restringible por variable.
  const origin = config.get<string>('CORS_ORIGIN', '*');
  app.enableCors({
    origin: origin === '*' ? '*' : origin.split(',').map((item) => item.trim()),
  });

  // whitelist descarta en silencio las propiedades que el DTO no declara
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      stopAtFirstError: true,
    }),
  );
}
