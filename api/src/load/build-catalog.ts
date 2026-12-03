import { createHash } from 'node:crypto';
import { CATEGORY_NAMES, SUBCATEGORY_NAMES } from './catalog-names';
import { cleanRow } from './clean-row';
import { repairColumns } from './cleaning-rules';
import { CatalogPlan, PlannedImportRow, PlannedProduct, RawRow } from './types';

interface Entry {
  importRow: PlannedImportRow;
  product: PlannedProduct | null;
}

/**
 * Aplica las reglas que necesitan mirar todo el archivo (filas repetidas, Id y
 * UPC duplicados) y devuelve lo que habría que guardar.
 */
export function buildCatalog(rows: RawRow[]): CatalogPlan {
  const firstByHash = new Map<string, Entry>();
  const timesSeen = new Map<string, number>();
  const entries: Entry[] = [];

  for (const row of rows) {
    const rowHash = createHash('sha256').update(row.rawLine).digest('hex');
    const occurrence = (timesSeen.get(rowHash) ?? 0) + 1;
    timesSeen.set(rowHash, occurrence);

    const importRow: PlannedImportRow = {
      lineNumber: row.lineNumber,
      rawLine: row.rawLine,
      rowHash,
      occurrence,
      observations: [],
      productId: null,
    };

    // R1: una línea idéntica no crea otro producto
    const original = firstByHash.get(rowHash);
    if (original) {
      importRow.observations.push(
        `Fila repetida de la línea ${original.importRow.lineNumber}`,
      );
      entries.push({ importRow, product: original.product });
      continue;
    }

    const repaired = repairColumns(row.columns);
    if (repaired.observation) importRow.observations.push(repaired.observation);

    let product: PlannedProduct | null = null;
    if (repaired.value) {
      const clean = cleanRow(repaired.value);
      if (Number.isInteger(clean.sourceId) && clean.sourceId > 0) {
        clean.observations.unshift(...importRow.observations);
        importRow.observations = clean.observations;
        product = { ...clean, id: 0 };
      } else {
        importRow.observations.push('Fila no interpretable: Id no válido');
      }
    }

    const entry = { importRow, product };
    firstByHash.set(rowHash, entry);
    entries.push(entry);
  }

  const products = [
    ...new Set(entries.flatMap(({ product }) => (product ? [product] : []))),
  ];
  assignIds(products);
  removeDuplicatedUpcs(products);

  for (const { importRow, product } of entries) {
    importRow.productId = product?.id ?? null;
  }

  return {
    ...collectClassifications(products),
    products,
    importRows: entries.map(({ importRow }) => importRow),
  };
}

/** R2: el Id del CSV es la llave; si se repite, la fila posterior recibe una nueva. */
function assignIds(products: PlannedProduct[]): void {
  let nextFreeId = Math.max(0, ...products.map((p) => p.sourceId)) + 1;
  const used = new Set<number>();

  for (const product of products) {
    if (used.has(product.sourceId)) {
      product.id = nextFreeId++;
      product.observations.push(
        `Id ${product.sourceId} repetido en el CSV: se asignó el ${product.id}`,
      );
    } else {
      product.id = product.sourceId;
      used.add(product.sourceId);
    }
  }
}

/** R3: el primero en el archivo conserva el UPC. */
function removeDuplicatedUpcs(products: PlannedProduct[]): void {
  const owners = new Map<string, number>();

  for (const product of products) {
    if (!product.upcCode) continue;
    const owner = owners.get(product.upcCode);
    if (owner === undefined) {
      owners.set(product.upcCode, product.id);
    } else {
      product.observations.push(
        `UPC ${product.upcCode} ya usado por el producto ${owner}`,
      );
      product.upcCode = null;
    }
  }
}

function collectClassifications(
  products: PlannedProduct[],
): Pick<CatalogPlan, 'categories' | 'subcategories'> {
  const categories = new Set(products.map((p) => p.categoryCode));
  const subcategories = new Map(
    products.map((p) => [p.subCategoryCode, p.categoryCode]),
  );

  return {
    categories: [...categories].map((code) => ({
      code,
      name: CATEGORY_NAMES[code] ?? code,
    })),
    subcategories: [...subcategories].map(([code, categoryCode]) => ({
      code,
      categoryCode,
      name: SUBCATEGORY_NAMES[code] ?? code,
    })),
  };
}
