import { EntityManager } from 'typeorm';
import { insertProducts } from './product-writer';
import { PlannedProduct } from './types';

const planned = (id: number, upcCode: string) =>
  ({
    id,
    sourceId: id,
    upcCode,
    observations: [],
  }) as unknown as PlannedProduct;

function fakeManager(existing: { id: number; upcCode: string }[]) {
  const saved: PlannedProduct[] = [];
  const builder = {
    insert: () => builder,
    into: () => builder,
    values: (product: PlannedProduct) => {
      saved.push(product);
      return builder;
    },
    execute: () => Promise.resolve(),
  };
  const manager = {
    find: () => Promise.resolve(existing),
    createQueryBuilder: () => builder,
    query: () => Promise.resolve(),
    connection: { getMetadata: () => ({ columns: [] }) },
  } as unknown as EntityManager;
  return { manager, saved };
}

describe('insertProducts', () => {
  it('conserva el Id del CSV cuando está libre', async () => {
    const { manager, saved } = fakeManager([]);
    const ids = await insertProducts(manager, [planned(9, '731135748917')]);

    expect(ids.get(9)).toBe(9);
    expect(saved[0].upcCode).toBe('731135748917');
  });

  it('deja sin UPC y marcado al que choca con un producto existente', async () => {
    const { manager, saved } = fakeManager([{ id: 6, upcCode: '10433218194' }]);
    await insertProducts(manager, [planned(102, '010433218194')]);

    expect(saved[0].upcCode).toBeNull();
    expect(saved[0].observations).toEqual([
      'UPC 010433218194 ya usado por otro producto',
    ]);
  });
});
