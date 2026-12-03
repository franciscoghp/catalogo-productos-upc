import { EntityManager } from 'typeorm';
import { Product } from '../database/entities/product.entity';
import { PlannedProduct } from './types';

const normalizeUpc = (upc: string): string => upc.padStart(12, '0');

/**
 * Inserta los productos que faltan respetando lo que ya hay en la base.
 * Devuelve, por cada id planificado, el id con el que quedó guardado.
 */
export async function insertProducts(
  manager: EntityManager,
  planned: PlannedProduct[],
): Promise<Map<number, number>> {
  const existing = await manager.find(Product, {
    select: { id: true, upcCode: true },
  });
  const usedIds = new Set(existing.map((p) => p.id));
  const usedUpcs = new Set(
    existing.flatMap((p) => (p.upcCode ? [normalizeUpc(p.upcCode)] : [])),
  );

  const withFreeId: PlannedProduct[] = [];
  const withTakenId: PlannedProduct[] = [];

  for (const product of planned) {
    const observations = [...product.observations];
    let { upcCode } = product;
    // Otro producto (creado o editado en la app) pudo tomar este código
    if (upcCode && usedUpcs.has(upcCode)) {
      observations.push(`UPC ${upcCode} ya usado por otro producto`);
      upcCode = null;
    }
    const candidate = { ...product, upcCode, observations };
    (usedIds.has(product.id) ? withTakenId : withFreeId).push(candidate);
  }

  const savedIds = new Map<number, number>();

  for (const product of withFreeId) {
    await insertWithExplicitId(manager, product);
    savedIds.set(product.id, product.id);
  }
  await syncIdSequence(manager);

  for (const { id, observations, ...data } of withTakenId) {
    const result = await manager.insert(Product, {
      ...data,
      observations: [...observations, `El Id ${id} ya estaba ocupado`],
    });
    savedIds.set(id, result.identifiers[0].id as number);
  }

  return savedIds;
}

/**
 * En PostgreSQL, insert() de TypeORM omite la columna autoincremental aunque se
 * le pase un valor: hay que nombrar las columnas para conservar el Id del CSV.
 */
async function insertWithExplicitId(
  manager: EntityManager,
  product: PlannedProduct,
): Promise<void> {
  const columns = manager.connection
    .getMetadata(Product)
    .columns.map((column) => column.propertyName);

  await manager
    .createQueryBuilder()
    .insert()
    .into(Product, columns)
    .values(product)
    .execute();
}

/**
 * Insertar ids explícitos no avanza la secuencia de PostgreSQL. Se adelanta al
 * mayor id usado, sin retroceder nunca.
 */
async function syncIdSequence(manager: EntityManager): Promise<void> {
  await manager.query(`
    SELECT setval(
      pg_get_serial_sequence('products', 'id'),
      GREATEST(
        (SELECT COALESCE(MAX(id), 1) FROM products),
        (SELECT last_value FROM products_id_seq)
      )
    )
  `);
}
