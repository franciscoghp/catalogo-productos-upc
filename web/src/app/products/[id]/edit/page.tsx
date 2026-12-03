"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminOnly } from "@/components/AdminOnly";
import { ProductForm } from "@/components/ProductForm";
import type { Product } from "@/lib/types";
import { useApi } from "@/lib/use-api";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { data: product, error } = useApi<Product>(
    `/products/${encodeURIComponent(id)}`,
  );

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/products" className="link text-sm">
        ← Volver al listado
      </Link>
      <h1 className="text-xl font-semibold">Editar producto</h1>
      <AdminOnly>
        {(session) => (
          <>
            {error && <p className="alert-error">{error}</p>}
            {!error && !product && <p className="text-sm">Cargando…</p>}
            {product && (
              <>
                {product.needsReview && (
                  <p className="card border-amber-300 bg-amber-50 text-sm">
                    Por revisar: {product.observations.join(". ")}
                  </p>
                )}
                <ProductForm username={session.username} product={product} />
              </>
            )}
          </>
        )}
      </AdminOnly>
    </div>
  );
}
