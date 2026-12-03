"use client";

import Link from "next/link";
import { AdminOnly } from "@/components/AdminOnly";
import { ProductForm } from "@/components/ProductForm";

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/products" className="link text-sm">
        ← Volver al listado
      </Link>
      <h1 className="text-xl font-semibold">Nuevo producto</h1>
      <AdminOnly>
        {(session) => <ProductForm username={session.username} />}
      </AdminOnly>
    </div>
  );
}
