import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Marca las rutas que no exigen token. Todas las demás lo exigen. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
