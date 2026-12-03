import type { Product } from "@/lib/types";
import { UpcCode } from "./UpcCode";

export function ProductDetails({ product }: { product: Product }) {
  const fields: [string, React.ReactNode][] = [
    ["Id", product.id],
    ["Id en el CSV", product.sourceId ?? "Creado en la aplicación"],
    ["Upc description", product.upcDescription || <em>Sin descripción</em>],
    ["Upc code", <UpcCode key="upc" value={product.upcCode} />],
    ["Categoría", `${product.categoryName} (${product.categoryCode})`],
    ["Subcategoría", `${product.subCategoryName} (${product.subCategoryCode})`],
    ["Fecha de alta", product.dateAdded ?? "—"],
    ["Agregado por", product.addedBy],
    ["Fecha de modificación", product.updatedDate ?? "—"],
    ["Modificado por", product.modifiedBy],
  ];

  return (
    <div className="space-y-4">
      {product.needsReview && (
        <div className="card border-amber-300 bg-amber-50 text-sm">
          <p className="mb-1 font-medium">Por revisar</p>
          <ul className="list-disc pl-5">
            {product.observations.map((observation) => (
              <li key={observation}>{observation}</li>
            ))}
          </ul>
        </div>
      )}
      <dl className="card grid gap-3 text-sm sm:grid-cols-[14rem_1fr]">
        {fields.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-medium text-slate-600">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
