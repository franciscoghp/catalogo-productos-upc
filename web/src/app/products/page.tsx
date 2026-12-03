"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/Pagination";
import { ProductTable } from "@/components/ProductTable";
import { clearFlash, peekFlash } from "@/lib/flash";
import { filterProducts, paginate, PAGE_SIZES } from "@/lib/product-list";
import { useSession } from "@/lib/session";
import type { Product } from "@/lib/types";
import { useApi } from "@/lib/use-api";

export default function ProductsPage() {
  const { data: products, error, reload } = useApi<Product[]>("/products");
  const [search, setSearch] = useState("");
  const [onlyReview, setOnlyReview] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PAGE_SIZES[1]);
  const [success, setSuccess] = useState(peekFlash);
  const [failure, setFailure] = useState("");
  const isAdmin = useSession()?.role === "admin";

  useEffect(clearFlash, []);

  if (error) return <p className="alert-error">{error}</p>;
  if (!products) return <p className="text-sm">Cargando productos…</p>;

  const pending = products.filter((product) => product.needsReview).length;
  const filtered = filterProducts(products, search, onlyReview);
  const { visible, current, totalPages } = paginate(filtered, page, size);

  function finishDelete(message: string, failed: boolean) {
    setSuccess(failed ? "" : message);
    setFailure(failed ? message : "");
    reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="title">Productos</h1>
        {isAdmin && (
          <Link href="/products/new" className="btn btn-success">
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
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <input
          type="search"
          aria-label="Buscar productos"
          placeholder="Buscar por Id, descripción o UPC"
          className="input max-w-sm"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={onlyReview}
            onChange={(event) => {
              setOnlyReview(event.target.checked);
              setPage(1);
            }}
          />
          Solo por revisar ({pending})
        </label>
        <span className="text-slate-600">
          {filtered.length} de {products.length} productos
        </span>
      </div>
      <ProductTable
        products={visible}
        isAdmin={isAdmin}
        onDeleted={(message) => finishDelete(message, false)}
        onError={(message) => finishDelete(message, true)}
      />
      <Pagination
        current={current}
        totalPages={totalPages}
        size={size}
        onPage={setPage}
        onSize={(next) => {
          setSize(next);
          setPage(1);
        }}
      />
    </div>
  );
}
