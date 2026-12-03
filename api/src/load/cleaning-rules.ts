import { Cleaned } from './types';

/*
 * Reglas de limpieza del CSV. Son funciones puras: reciben texto y devuelven
 * el valor limpio más la observación, sin tocar la base de datos.
 * La numeración R1..R15 está documentada en ia/planes/01-plan-inicial.md.
 */

export const COLUMN_COUNT = 9;
export const UNCLASSIFIED_SUFFIX = 'SIN';
export const UNKNOWN_CATEGORY = 'GEN';

const UPC_PATTERN = /^\d{12}$/;

/** R15: una coma sin comillas en la descripción produce una columna de más. */
export function repairColumns(columns: string[]): Cleaned<string[] | null> {
  if (columns.length === COLUMN_COUNT) return { value: columns };

  const [id, first, second, ...rest] = columns;
  if (columns.length === COLUMN_COUNT + 1 && UPC_PATTERN.test(rest[0].trim())) {
    return {
      value: [id, `${first},${second}`, ...rest],
      observation: 'Se unió la descripción, partida por una coma sin comillas',
    };
  }

  return {
    value: null,
    observation: `Fila no interpretable: tiene ${columns.length} columnas`,
  };
}

/** R4 a R7. Los casos sin una única lectura posible quedan en null. */
export function cleanUpc(raw: string): Cleaned<string | null> {
  const trimmed = raw.trim();
  if (UPC_PATTERN.test(trimmed)) {
    return trimmed === raw
      ? { value: trimmed }
      : { value: trimmed, observation: 'Se quitaron espacios del UPC' };
  }
  if (trimmed === '') {
    return { value: null, observation: 'UPC vacío' };
  }
  if (/e\+/i.test(trimmed)) {
    return {
      value: null,
      observation: `UPC en notación científica (${trimmed}): se perdieron dígitos`,
    };
  }

  const withZeros = trimmed.replace(/o/gi, '0');
  if (UPC_PATTERN.test(withZeros)) {
    return {
      value: withZeros,
      observation: `UPC corregido: letra O por cero (venía ${trimmed})`,
    };
  }
  if (/^\d{10,11}$/.test(trimmed)) {
    return {
      value: trimmed.padStart(12, '0'),
      observation: `UPC completado con ceros iniciales (venía ${trimmed})`,
    };
  }

  return { value: null, observation: `UPC no válido (${trimmed})` };
}

export interface Classification {
  categoryCode: string;
  subCategoryCode: string;
}

/** R7, R9, R10 y R11. Cuando hay conflicto manda el prefijo de la subcategoría. */
export function cleanClassification(
  rawCategory: string,
  rawSubCategory: string,
): { value: Classification; observations: string[] } {
  const observations: string[] = [];
  let category = rawCategory.trim().toUpperCase();
  let subCategory = rawSubCategory.trim().toUpperCase();

  if (category !== rawCategory || subCategory !== rawSubCategory) {
    observations.push('Códigos de clasificación normalizados');
  }

  const prefix = subCategory.includes('-') ? subCategory.split('-')[0] : '';
  if (!category) {
    category = prefix || UNKNOWN_CATEGORY;
    observations.push(`Categoría vacía: se asignó ${category}`);
  } else if (prefix && prefix !== category) {
    observations.push(
      `Categoría ${category} no corresponde a ${subCategory}: se corrigió a ${prefix}`,
    );
    category = prefix;
  }
  if (!subCategory) {
    subCategory = `${category}-${UNCLASSIFIED_SUFFIX}`;
    observations.push(`SubCategoría vacía: se asignó ${subCategory}`);
  }

  return {
    value: { categoryCode: category, subCategoryCode: subCategory },
    observations,
  };
}

/** Construye la fecha UTC solo si existe en el calendario. */
function toUtcDate(isoText: string): Date | null {
  const date = new Date(isoText);
  if (Number.isNaN(date.getTime())) return null;
  // JavaScript convierte el 30 de febrero en marzo: se compara ida y vuelta
  return date.toISOString().slice(0, 19) === isoText.slice(0, 19) ? date : null;
}

/** R12 y R13. */
export function cleanDate(raw: string, field: string): Cleaned<Date | null> {
  const text = raw.trim();

  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(text)) {
    const date = toUtcDate(text);
    if (date) return { value: date };
  }

  const local = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(text);
  if (local) {
    const [, day, month, year, hour, minute] = local;
    const date = toUtcDate(`${year}-${month}-${day}T${hour}:${minute}:00Z`);
    if (date) {
      return {
        value: date,
        observation: `${field} venía como "${text}": se interpretó como dd/MM/yyyy en UTC`,
      };
    }
  }

  return {
    value: null,
    observation: `${field} no válida (${text || 'vacía'})`,
  };
}
