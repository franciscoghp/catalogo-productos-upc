"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ConfirmDialog } from "./ConfirmDialog";

interface Props {
  product: Product;
  onDeleted: (message: string) => void;
  onError: (message: string) => void;
}

export function DeleteProductButton({ product, onDeleted, onError }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const name = product.upcDescription || `Producto ${product.id}`;

  async function remove() {
    setDeleting(true);
    try {
      await apiFetch(`/products/${product.id}`, { method: "DELETE" });
      setConfirming(false);
      onDeleted(`Producto ${product.id} eliminado`);
    } catch (cause) {
      setConfirming(false);
      setDeleting(false);
      onError((cause as Error).message);
    }
  }

  return (
    <>
      <button
        type="button"
        className="link text-red-700"
        onClick={() => setConfirming(true)}
      >
        Eliminar
      </button>
      <ConfirmDialog
        open={confirming}
        title="Eliminar producto"
        confirmLabel={deleting ? "Eliminando…" : "Sí, eliminar"}
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      >
        ¿Seguro que quieres eliminar <strong>{name}</strong> (Id {product.id})?
        No se puede deshacer.
      </ConfirmDialog>
    </>
  );
}
