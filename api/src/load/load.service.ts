import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DataSource,
  EntityManager,
  EntityTarget,
  ObjectLiteral,
} from 'typeorm';
import { Category } from '../database/entities/category.entity';
import { ImportRow } from '../database/entities/import-row.entity';
import { Product } from '../database/entities/product.entity';
import { Subcategory } from '../database/entities/subcategory.entity';
import { User } from '../database/entities/user.entity';
import { buildCatalog } from './build-catalog';
import { readCsv } from './csv-reader';
import { LoadSummary } from './load-summary';
import { insertProducts } from './product-writer';
import { seedUsers } from './seed-users';
import { CatalogPlan, PlannedImportRow } from './types';

const DEFAULT_CSV_PATH = resolve(__dirname, '../../../data/productos.csv');
/** Número arbitrario que identifica el bloqueo de la carga en PostgreSQL. */
const LOAD_LOCK_KEY = 727001;

const rowKey = (row: { rowHash: string; occurrence: number }): string =>
  `${row.rowHash}:${row.occurrence}`;

@Injectable()
export class LoadService {
  private readonly logger = new Logger(LoadService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
  ) {}

  async run(): Promise<LoadSummary> {
    const path = this.config.get<string>('CSV_PATH', DEFAULT_CSV_PATH);
    const plan = buildCatalog(readCsv(await readFile(path, 'utf8')));

    // Una sola transacción: la carga entra completa o no entra
    const summary = await this.dataSource.transaction(async (manager) => {
      // Si llegan dos cargas a la vez, la segunda espera a la primera
      await manager.query('SELECT pg_advisory_xact_lock($1)', [LOAD_LOCK_KEY]);
      return this.persist(manager, plan);
    });

    this.logger.log(
      `Carga terminada: ${summary.created.products} productos nuevos, ` +
        `${summary.totals.products} en total`,
    );
    return summary;
  }

  /**
   * Una fila ya cargada cuyo producto sigue existiendo no se toca (se respetan
   * las ediciones). Si la fila es nueva o su producto se eliminó, se crea.
   */
  private async persist(
    manager: EntityManager,
    plan: CatalogPlan,
  ): Promise<LoadSummary> {
    const categories = await this.insertMissing(
      manager,
      Category,
      plan.categories,
    );
    const subcategories = await this.insertMissing(
      manager,
      Subcategory,
      plan.subcategories,
    );

    const stored = new Map(
      (await manager.find(ImportRow)).map((row) => [rowKey(row), row]),
    );

    // id planificado -> id del producto que ya existe en la base
    const savedIds = new Map<number, number>();
    for (const row of plan.importRows) {
      const previous = stored.get(rowKey(row));
      if (row.productId !== null && previous?.productId) {
        savedIds.set(row.productId, previous.productId);
      }
    }

    const missing = plan.products.filter((p) => !savedIds.has(p.id));
    for (const [plannedId, id] of await insertProducts(manager, missing)) {
      savedIds.set(plannedId, id);
    }

    const newRows = await this.saveImportRows(
      manager,
      plan.importRows,
      stored,
      savedIds,
    );

    return {
      rows: {
        read: plan.importRows.length,
        new: newRows,
        alreadyLoaded: plan.importRows.length - newRows,
      },
      created: {
        categories,
        subcategories,
        products: missing.length,
        users: await seedUsers(manager),
      },
      totals: {
        categories: await manager.count(Category),
        subcategories: await manager.count(Subcategory),
        products: await manager.count(Product),
        users: await manager.count(User),
      },
      needsReview: await manager
        .createQueryBuilder(Product, 'product')
        .select([
          'product.id',
          'product.upcDescription',
          'product.observations',
        ])
        .where('cardinality(product.observations) > 0')
        .orderBy('product.id')
        .getMany()
        .then((products) =>
          products.map(({ id, upcDescription, observations }) => ({
            id,
            upcDescription,
            observations,
          })),
        ),
    };
  }

  private async insertMissing<T extends ObjectLiteral>(
    manager: EntityManager,
    entity: EntityTarget<T>,
    values: T[] | object[],
  ): Promise<number> {
    const before = await manager.count(entity);
    await manager
      .createQueryBuilder()
      .insert()
      .into(entity)
      .values(values)
      .orIgnore()
      .execute();
    return (await manager.count(entity)) - before;
  }

  /** Guarda las filas nuevas y vuelve a enlazar las que perdieron su producto. */
  private async saveImportRows(
    manager: EntityManager,
    rows: PlannedImportRow[],
    stored: Map<string, ImportRow>,
    savedIds: Map<number, number>,
  ): Promise<number> {
    let inserted = 0;
    for (const row of rows) {
      const productId =
        row.productId === null ? null : savedIds.get(row.productId)!;
      const previous = stored.get(rowKey(row));

      if (!previous) {
        await manager.insert(ImportRow, { ...row, productId });
        inserted++;
      } else if (previous.productId !== productId) {
        await manager.update(ImportRow, previous.id, { productId });
      }
    }
    return inserted;
  }
}
