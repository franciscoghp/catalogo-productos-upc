import { parse } from 'csv-parse/sync';
import { RawRow } from './types';

interface ParsedLine {
  record: string[];
  raw: string;
  info: { lines: number };
}

/** Separa el CSV respetando comillas y conserva el texto original de cada fila. */
export function readCsv(content: string): RawRow[] {
  const parsed = parse(content, {
    bom: true,
    from_line: 2, // la primera línea es el encabezado
    info: true,
    raw: true,
    relax_column_count: true, // las filas mal formadas se tratan en las reglas
    skip_empty_lines: true,
  }) as unknown as ParsedLine[];

  return parsed.map(({ record, raw, info }) => ({
    lineNumber: info.lines,
    rawLine: raw.replace(/\r?\n$/, ''),
    columns: record,
  }));
}
