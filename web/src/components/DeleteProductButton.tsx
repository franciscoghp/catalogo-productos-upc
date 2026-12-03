"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/lib/types";

interface Props {
  product: Product;
  onDeleted: (message: string) => void;
  onError: (message: string) => void;
}

export function DeleteProductButton({ product, onDeleted, onError }: Props) {
  const [deleting, setDeleting] = useState(false);

  async function handleClick() {
    const name = product.upcDescription || `producto ${product.id}`;
    if (!window.confirm(`¿Eliminar "${name}"? No se puede deshacer.`)) return;

    setDeleting(true);
    try {
      await apiFetch(`/products/${product.id}`, { method: "DELETE" });
      onDeleted(`Producto ${product.id} eliminado`);
    } catch (cause) {
      onError((cause as Error).message);
      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      className="link text-red-700"
      onClick={handleClick}
      disabled={deleting}
    >
      {deleting ? "Eliminando…" : "Eliminar"}
    </button>
  );
}
