import { formatDate, formatUpc } from './product.view';

describe('formato de salida', () => {
  it('devuelve el UPC con sus 12 dígitos', () => {
    expect(formatUpc('10433218194')).toBe('010433218194');
    expect(formatUpc(null)).toBeNull();
  });

  it('devuelve fechas UTC ISO 8601 sin milisegundos', () => {
    expect(formatDate(new Date('2026-01-15T14:30:00.500Z'))).toBe(
      '2026-01-15T14:30:00Z',
    );
    expect(formatDate(null)).toBeNull();
  });
});
