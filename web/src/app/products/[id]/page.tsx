"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ProductDetails } from "@/components/ProductDetails";
import { useSession } from "@/lib/session";
import type { Product } from "@/lib/types";
import { useApi } from "@/lib/use-api";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const isAdmin = useSession()?.role === "admin";
  const { data: product, error } = useApi<Product>(
    `/products/${encodeURIComponent(id)}`,
  );

  return (
    <div className="space-y-4">
      <Link href="/products" className="link text-sm">
        ← Volver al listado
      </Link>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Detalle del producto</h1>
        {isAdmin && product && (
          <Link href={`/products/${product.id}/edit`} className="btn">
            Editar
          </Link>
        )}
      </div>
      {error && <p className="alert-error">{error}</p>}
      {!error && !product && <p className="text-sm">Cargando…</p>}
      {product && <ProductDetails product={product} />}
    </div>
  );
}
