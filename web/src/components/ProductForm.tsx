"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { setFlash } from "@/lib/flash";
import {
  auditFor,
  findByUpc,
  validate,
  type FieldErrors,
  type ProductFields,
} from "@/lib/product-form";
import type { Category, Product, Subcategory } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { FormField } from "./FormField";

interface Props {
  username: string;
  /** Ausente al crear */
  product?: Product;
}

export function ProductForm({ username, product }: Props) {
  const router = useRouter();
  const [fields, setFields] = useState<ProductFields>({
    upcCode: product?.upcCode ?? "",
    upcDescription: product?.upcDescription ?? "",
    categoryCode: product?.categoryCode ?? "",
    subCategoryCode: product?.subCategoryCode ?? "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);
  const [audit] = useState(() => auditFor(username, product));

  const categories = useApi<Category[]>("/categories");
  const subcategories = useApi<Subcategory[]>(
    fields.categoryCode
      ? `/categories/${fields.categoryCode}/subcategories`
      : null,
  );

  function change(changes: Partial<ProductFields>) {
    setFields((current) => ({ ...current, ...changes }));
    setErrors({});
    setFailure("");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validate(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setFailure("");
    try {
      const upcCode = fields.upcCode.trim();
      // Aviso rápido; la garantía de unicidad está en la API y en la base
      const products = await apiFetch<Product[]>("/products");
      const owner = findByUpc(products, upcCode, product?.id);
      if (owner) {
        setErrors({ upcCode: `El Upc code ya existe (producto ${owner.id})` });
        setSaving(false);
        return;
      }

      const saved = await apiFetch<Product>(
        product ? `/products/${product.id}` : "/products",
        {
          method: product ? "PUT" : "POST",
          body: { ...fields, upcCode, ...audit },
        },
      );
      setFlash(`Producto ${saved.id} ${product ? "actualizado" : "creado"}`);
      router.push("/products");
    } catch (cause) {
      setFailure((cause as Error).message);
      setSaving(false);
    }
  }

  const loadError = categories.error ?? subcategories.error;

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-4">
      <FormField id="upcCode" label="Upc code *" error={errors.upcCode}>
        <input
          id="upcCode"
          className="input font-mono"
          inputMode="numeric"
          maxLength={12}
          value={fields.upcCode}
          onChange={(event) => change({ upcCode: event.target.value })}
        />
      </FormField>
      <FormField id="upcDescription" label="Upc description">
        <input
          id="upcDescription"
          className="input"
          maxLength={255}
          value={fields.upcDescription}
          onChange={(event) => change({ upcDescription: event.target.value })}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="categoryCode"
          label="Categoría *"
          error={errors.categoryCode}
        >
          <select
            id="categoryCode"
            className="input"
            value={fields.categoryCode}
            // Al cambiar la categoría se descarta la subcategoría anterior
            onChange={(event) =>
              change({
                categoryCode: event.target.value,
                subCategoryCode: "",
              })
            }
          >
            <option value="">Selecciona…</option>
            {categories.data?.map((category) => (
              <option key={category.code} value={category.code}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField
          id="subCategoryCode"
          label="Subcategoría *"
          error={errors.subCategoryCode}
        >
          <select
            id="subCategoryCode"
            className="input"
            disabled={!subcategories.data}
            value={fields.subCategoryCode}
            onChange={(event) =>
              change({ subCategoryCode: event.target.value })
            }
          >
            <option value="">
              {fields.categoryCode ? "Selecciona…" : "Elige una categoría"}
            </option>
            {subcategories.data?.map((subcategory) => (
              <option key={subcategory.code} value={subcategory.code}>
                {subcategory.name}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <fieldset className="audit grid gap-3 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium text-blue-900">
          Auditoría · se registra automáticamente al guardar
        </legend>
        {(
          [
            ["dateAdded", "Fecha de alta"],
            ["addedBy", "Agregado por"],
            ["updatedDate", "Fecha de modificación"],
            ["modifiedBy", "Modificado por"],
          ] as const
        ).map(([key, label]) => (
          <FormField key={key} id={key} label={label}>
            <input
              id={key}
              className="input"
              readOnly
              disabled
              value={audit[key] ?? "—"}
            />
          </FormField>
        ))}
      </fieldset>

      {(failure || loadError) && (
        <p role="alert" className="alert-error">
          {failure || loadError}
        </p>
      )}
      <button type="submit" className="btn btn-success" disabled={saving}>
        {saving ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
