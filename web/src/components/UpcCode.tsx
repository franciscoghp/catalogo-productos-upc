export function UpcCode({ value }: { value: string | null }) {
  if (value === null) return <span className="badge">Sin UPC</span>;
  return <span className="font-mono">{value}</span>;
}
