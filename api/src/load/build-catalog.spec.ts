import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildCatalog } from './build-catalog';
import { readCsv } from './csv-reader';

describe('catálogo construido desde data/productos.csv', () => {
  const content = readFileSync(
    resolve(__dirname, '../../../data/productos.csv'),
    'utf8',
  );
  const rows = readCsv(content);
  const plan = buildCatalog(rows);
  const byId = (id: number) => plan.products.find((p) => p.id === id)!;

  it('conserva las 120 filas y crea 119 productos', () => {
    expect(plan.importRows).toHaveLength(120);
    expect(plan.products).toHaveLength(119);
    expect(plan.importRows.every((row) => row.productId !== null)).toBe(true);
  });

  it('conserva el texto original de cada línea', () => {
    const lines = content.trimEnd().split('\n').slice(1);
    expect(plan.importRows.map((row) => row.rawLine)).toEqual(lines);
    expect(plan.importRows[0].lineNumber).toBe(2);
  });

  it('une la fila repetida idéntica en un solo producto', () => {
    const repeated = plan.importRows.filter((row) => row.productId === 2);
    expect(repeated.map((row) => row.occurrence)).toEqual([1, 2]);
  });

  it('da una llave nueva al Id 50 repetido', () => {
    expect(byId(50).upcDescription).toBe('Bebida Energizante 250ml Pack 6');
    expect(byId(119)).toMatchObject({
      sourceId: 50,
      upcDescription: 'Té Helado Limón 500ml',
    });
  });

  it('deja sin UPC solo a los productos 101, 103 y 104', () => {
    const withoutUpc = plan.products.filter((p) => !p.upcCode).map((p) => p.id);
    expect(withoutUpc.sort()).toEqual([101, 103, 104]);
  });

  it('no repite ningún UPC', () => {
    const codes = plan.products.flatMap((p) => p.upcCode ?? []);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('respeta comillas y repara la coma sin comillas', () => {
    expect(byId(109).upcDescription).toBe(
      'Galletas de Avena, Pasas y Miel 300g',
    );
    expect(byId(110).upcDescription).toBe('Agua "Premium" Alcalina 600ml');
    expect(byId(118)).toMatchObject({
      upcDescription: 'Cereal Maíz Azucarado 500g, Pack 2',
      upcCode: '930103105183',
      subCategoryCode: 'SNK-GAL',
    });
  });

  it('marca para revisión exactamente las filas con problemas', () => {
    const flagged = plan.products
      .filter((p) => p.observations.length > 0)
      .map((p) => p.id)
      .sort((a, b) => a - b);
    expect(flagged).toEqual([
      101, 103, 104, 105, 107, 108, 111, 112, 113, 114, 115, 116, 117, 118, 119,
    ]);
  });

  it('produce 5 categorías con nombre', () => {
    expect(plan.categories.map((c) => c.code).sort()).toEqual([
      'BEB',
      'LAC',
      'LIM',
      'PAN',
      'SNK',
    ]);
    expect(plan.subcategories.every((s) => s.name !== s.code)).toBe(true);
  });
});
