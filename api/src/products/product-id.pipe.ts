import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const MAX_INT32 = 2_147_483_647;

/** Evita que un id no numérico o fuera de rango llegue a PostgreSQL. */
@Injectable()
export class ProductIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = Number(value);
    if (!/^\d+$/.test(value) || id > MAX_INT32) {
      throw new BadRequestException('El id del producto debe ser un número');
    }
    return id;
  }
}
