import type { Product } from "./types";

export interface ProductFields {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
}

export type FieldErrors = Partial<Record<keyof ProductFields, string>>;

/** Mismas reglas que la API, para avisar antes de enviar. */
export function validate(fields: ProductFields): FieldErrors {
  const errors: FieldErrors = {};
  const upc = fields.upcCode.trim();

  if (!upc) errors.upcCode = "upcCode es obligatorio";
  else if (!/^\d{12}$/.test(upc))
    errors.upcCode = "upcCode debe tener exactamente 12 dígitos";
  if (!fields.categoryCode) errors.categoryCode = "categoryCode es obligatorio";
  if (!fields.subCategoryCode)
    errors.subCategoryCode = "subCategoryCode es obligatorio";

  return errors;
}

export function findByUpc(
  products: Product[],
  upcCode: string,
  ownId?: number,
): Product | undefined {
  return products.find(
    (product) => product.upcCode === upcCode && product.id !== ownId,
  );
}

const nowUtc = (): string => `${new Date().toISOString().slice(0, 19)}Z`;

/** Valores de auditoría que el formulario muestra y envía. */
export function auditFor(username: string, product?: Product) {
  const now = nowUtc();
  return {
    dateAdded: product ? product.dateAdded : now,
    addedBy: product ? product.addedBy : username,
    updatedDate: now,
    modifiedBy: username,
  };
}
