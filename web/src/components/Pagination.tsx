import { ALL, PAGE_SIZES } from "@/lib/product-list";

interface Props {
  current: number;
  totalPages: number;
  size: number;
  onPage: (page: number) => void;
  onSize: (size: number) => void;
}

export function Pagination({
  current,
  totalPages,
  size,
  onPage,
  onSize,
}: Props) {
  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <label className="flex items-center gap-2">
        Por página
        <select
          className="input w-auto"
          value={size}
          onChange={(event) => onSize(Number(event.target.value))}
        >
          {PAGE_SIZES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
          <option value={ALL}>Todos</option>
        </select>
      </label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="btn"
          disabled={current === 1}
          onClick={() => onPage(current - 1)}
        >
          Anterior
        </button>
        <span>
          Página {current} de {totalPages}
        </span>
        <button
          type="button"
          className="btn"
          disabled={current === totalPages}
          onClick={() => onPage(current + 1)}
        >
          Siguiente
        </button>
      </div>
    </nav>
  );
}
