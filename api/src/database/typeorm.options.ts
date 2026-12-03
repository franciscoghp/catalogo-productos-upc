import { join } from 'node:path';
import type { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';
import { Category } from './entities/category.entity';
import { ImportRow } from './entities/import-row.entity';
import { Product } from './entities/product.entity';
import { Subcategory } from './entities/subcategory.entity';
import { User } from './entities/user.entity';

/** Configuración compartida por la aplicación y por la CLI de migraciones. */
export function buildTypeOrmOptions(url: string): PostgresConnectionOptions {
  return {
    type: 'postgres',
    url,
    entities: [Category, Subcategory, Product, User, ImportRow],
    migrations: [join(__dirname, 'migrations/*.{ts,js}')],
    synchronize: false,
  };
}
