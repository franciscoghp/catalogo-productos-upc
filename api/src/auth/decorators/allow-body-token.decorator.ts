import { SetMetadata } from '@nestjs/common';

export const ALLOW_BODY_TOKEN_KEY = 'allowBodyToken';

/**
 * Para rutas GET que modifican datos (la eliminación del enunciado) y que por
 * eso admiten el token en el body, igual que POST, PUT, PATCH y DELETE.
 */
export const AllowBodyToken = () => SetMetadata(ALLOW_BODY_TOKEN_KEY, true);
