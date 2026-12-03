import {
  cleanClassification,
  cleanDate,
  cleanUpc,
  repairColumns,
} from './cleaning-rules';

describe('cleanUpc', () => {
  it.each([
    ['795106933306', '795106933306'],
    [' 863794026546 ', '863794026546'],
    ['10433218194', '010433218194'],
    ['32871O122691', '328710122691'],
    ['4.24E+11', null],
    ['', null],
    ['ABC', null],
  ])('limpia %p', (raw, expected) => {
    expect(cleanUpc(raw).value).toBe(expected);
  });

  it('no añade observaciones a un código correcto', () => {
    expect(cleanUpc('795106933306').observation).toBeUndefined();
  });
});

describe('cleanClassification', () => {
  it.each([
    ['lac', 'lac-yog', 'LAC', 'LAC-YOG'],
    ['BEB', 'LAC-LEC', 'LAC', 'LAC-LEC'],
    ['', 'LIM-PAP', 'LIM', 'LIM-PAP'],
    ['SNK', '', 'SNK', 'SNK-SIN'],
    ['', '', 'GEN', 'GEN-SIN'],
  ])('(%p, %p)', (category, subCategory, expectedCategory, expectedSub) => {
    expect(cleanClassification(category, subCategory).value).toEqual({
      categoryCode: expectedCategory,
      subCategoryCode: expectedSub,
    });
  });
});

describe('cleanDate', () => {
  it('acepta ISO 8601 en UTC', () => {
    expect(cleanDate('2026-01-15T14:30:00Z', 'x').value?.toISOString()).toBe(
      '2026-01-15T14:30:00.000Z',
    );
  });

  it('rechaza una fecha que no existe', () => {
    expect(cleanDate('2026-02-30T10:00:00Z', 'x').value).toBeNull();
  });

  it('interpreta dd/MM/yyyy como UTC', () => {
    expect(cleanDate('15/03/2026 10:00', 'x').value?.toISOString()).toBe(
      '2026-03-15T10:00:00.000Z',
    );
  });
});

describe('repairColumns', () => {
  it('no inventa una reparación si el UPC no queda en su sitio', () => {
    expect(repairColumns(['1', 'a', 'b', 'c']).value).toBeNull();
  });
});
