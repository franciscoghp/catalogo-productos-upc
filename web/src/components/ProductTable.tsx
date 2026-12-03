import Link from "next/link";
import type { Product } from "@/lib/types";
import { DeleteProductButton } from "./DeleteProductButton";
import { UpcCode } from "./UpcCode";

const COLUMNS = [
  "Id",
  "Upc description",
  "Upc code",
  "Categoría",
  "Subcategoría",
  "Fecha de alta",
  "Fecha de modificación",
  "Acciones",
];

interface Props {
  products: Product[];
  isAdmin: boolean;
  onDeleted: (message: string) => void;
  onError: (message: string) => void;
}

export function ProductTable({ products, isAdmin, onDeleted, onError }: Props) {
  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full text-left text-sm">
        <thead className="table-head">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} className="px-3 py-2 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="table-row">
              <td className="px-3 py-2 text-slate-500">{product.id}</td>
              <td className="px-3 py-2">
                {product.upcDescription || <em>Sin descripción</em>}{" "}
                {product.needsReview && (
                  <span
                    className="badge"
                    title={product.observations.join(". ")}
                  >
                    Por revisar
                  </span>
                )}
              </td>
              <td className="px-3 py-2">
                <UpcCode value={product.upcCode} />
              </td>
              <td className="px-3 py-2">{product.categoryName}</td>
              <td className="px-3 py-2">{product.subCategoryName}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                {product.dateAdded ?? "—"}
              </td>
              <td className="px-3 py-2 whitespace-nowrap">
                {product.updatedDate ?? "—"}
              </td>
              <td className="px-3 py-2 whitespace-nowrap">
                <Link href={`/products/${product.id}`} className="link">
                  Ver
                </Link>
                {isAdmin && (
                  <>
                    <Link
                      href={`/products/${product.id}/edit`}
                      className="link ml-3"
                    >
                      Editar
                    </Link>
                    <span className="ml-3">
                      <DeleteProductButton
                        product={product}
                        onDeleted={onDeleted}
                        onError={onError}
                      />
                    </span>
                  </>
                )}
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan={COLUMNS.length} className="px-3 py-6 text-center">
                No hay productos para mostrar
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
