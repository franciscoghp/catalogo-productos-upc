import type { Product } from "./types";

export const PAGE_SIZES = [10, 20, 50] as const;
/** Tamaño de página que muestra todo el catálogo. */
export const ALL = 0;

const normalize = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Busca por Id exacto, o por parte de la descripción o del UPC. */
export function filterProducts(
  products: Product[],
  search: string,
  onlyReview: boolean,
): Product[] {
  const term = normalize(search.trim());
  return products.filter((product) => {
    if (onlyReview && !product.needsReview) return false;
    if (!term) return true;
    return (
      String(product.id) === term ||
      normalize(product.upcDescription).includes(term) ||
      (product.upcCode?.includes(term) ?? false)
    );
  });
}

export function paginate<T>(items: T[], page: number, size: number) {
  const totalPages =
    size === ALL ? 1 : Math.max(1, Math.ceil(items.length / size));
  // Si tras eliminar o filtrar la página ya no existe, se muestra la última
  const current = Math.min(page, totalPages);
  const visible =
    size === ALL ? items : items.slice((current - 1) * size, current * size);
  return { visible, current, totalPages };
}
