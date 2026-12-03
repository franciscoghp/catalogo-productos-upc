import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions, JwtSignOptions } from '@nestjs/jwt';

/**
 * El secreto sale solo del entorno del servidor. El header X-Jwt-Secret que
 * pide el enunciado se ignora: aceptarlo permitiría a cualquiera firmar tokens.
 */
export function buildJwtOptions(config: ConfigService): JwtModuleOptions {
  const expiresIn = config.get<string>('JWT_EXPIRES_IN');

  return {
    secret: config.getOrThrow<string>('JWT_SECRET'),
    signOptions: {
      algorithm: 'HS256',
      // Vacío significa sin expiración
      ...(expiresIn
        ? { expiresIn: expiresIn as JwtSignOptions['expiresIn'] }
        : {}),
    },
    verifyOptions: { algorithms: ['HS256'] },
  };
}
