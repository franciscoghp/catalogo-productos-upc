import { Product } from '../database/entities/product.entity';

/** Forma en que la API entrega un producto. */
export interface ProductView {
  id: number;
  sourceId: number | null;
  /** 12 dígitos como texto para conservar el cero inicial */
  upcCode: string | null;
  upcDescription: string;
  categoryCode: string;
  categoryName: string;
  subCategoryCode: string;
  subCategoryName: string;
  dateAdded: string | null;
  updatedDate: string | null;
  addedBy: string;
  modifiedBy: string;
  needsReview: boolean;
  observations: string[];
}

export const formatUpc = (upc: string | null): string | null =>
  upc === null ? null : upc.padStart(12, '0');

/** UTC ISO 8601 sin milisegundos: 2026-01-15T14:30:00Z */
export const formatDate = (date: Date | null): string | null =>
  date === null ? null : `${date.toISOString().slice(0, 19)}Z`;

export function toProductView(product: Product): ProductView {
  return {
    id: product.id,
    sourceId: product.sourceId,
    upcCode: formatUpc(product.upcCode),
    upcDescription: product.upcDescription,
    categoryCode: product.categoryCode,
    categoryName: product.subcategory.category.name,
    subCategoryCode: product.subCategoryCode,
    subCategoryName: product.subcategory.name,
    dateAdded: formatDate(product.dateAdded),
    updatedDate: formatDate(product.updatedDate),
    addedBy: product.addedBy,
    modifiedBy: product.modifiedBy,
    needsReview: product.observations.length > 0,
    observations: product.observations,
  };
}
