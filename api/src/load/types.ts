export interface RawRow {
  lineNumber: number;
  rawLine: string;
  columns: string[];
}

/** Resultado de una regla: el valor limpio y, si hubo que intervenir, por qué. */
export interface Cleaned<T> {
  value: T;
  observation?: string;
}

export interface CleanRow {
  sourceId: number;
  upcDescription: string;
  upcCode: string | null;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: Date | null;
  updatedDate: Date | null;
  addedBy: string;
  modifiedBy: string;
  observations: string[];
}

export interface PlannedProduct extends CleanRow {
  id: number;
}

export interface PlannedImportRow {
  lineNumber: number;
  rawLine: string;
  rowHash: string;
  /** Distingue líneas idénticas: 1 la primera, 2 la segunda... */
  occurrence: number;
  observations: string[];
  /** null cuando la fila no se pudo interpretar */
  productId: number | null;
}

export interface CatalogPlan {
  categories: { code: string; name: string }[];
  subcategories: { code: string; name: string; categoryCode: string }[];
  products: PlannedProduct[];
  importRows: PlannedImportRow[];
}
