"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DeleteProductButton } from "@/components/DeleteProductButton";
import { UpcCode } from "@/components/UpcCode";
import { clearFlash, peekFlash } from "@/lib/flash";
import { useSession } from "@/lib/session";
import type { Product } from "@/lib/types";
import { useApi } from "@/lib/use-api";

const COLUMNS = [
  "UpcDescription",
  "UpcCode",
  "Categoría",
  "SubCategoría",
  "Fecha de alta",
  "Fecha de modificación",
  "Acciones",
];

export default function ProductsPage() {
  const { data: products, error, reload } = useApi<Product[]>("/products");
  const [onlyReview, setOnlyReview] = useState(false);
  const [success, setSuccess] = useState(peekFlash);
  const [failure, setFailure] = useState("");
  const isAdmin = useSession()?.role === "admin";

  useEffect(clearFlash, []);

  if (error) return <p className="alert-error">{error}</p>;
  if (!products) return <p className="text-sm">Cargando productos…</p>;

  const pending = products.filter((product) => product.needsReview);
  const visible = onlyReview ? pending : products;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Productos</h1>
        {isAdmin && (
          <Link href="/products/new" className="btn btn-primary">
            Nuevo producto
          </Link>
        )}
      </div>
      {success && (
        <p role="status" className="alert-success">
          {success}
        </p>
      )}
      {failure && (
        <p role="alert" className="alert-error">
          {failure}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-slate-600">
          {visible.length} de {products.length} productos
        </span>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={onlyReview}
            onChange={(event) => setOnlyReview(event.target.checked)}
          />
          Solo por revisar ({pending.length})
        </label>
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-100">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} className="px-3 py-2 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((product) => (
              <tr key={product.id} className="border-b border-slate-100">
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
                <td className="px-3 py-2">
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
                          onDeleted={(message) => {
                            setFailure("");
                            setSuccess(message);
                            reload();
                          }}
                          onError={(message) => {
                            setSuccess("");
                            setFailure(message);
                            reload();
                          }}
                        />
                      </span>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-3 py-6 text-center">
                  No hay productos para mostrar
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
