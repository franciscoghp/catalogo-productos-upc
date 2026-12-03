import { cleanClassification, cleanDate, cleanUpc } from './cleaning-rules';
import { CleanRow } from './types';

/** Aplica las reglas de campo a una fila que ya tiene sus 9 columnas. */
export function cleanRow(columns: string[]): CleanRow {
  const [id, description, upc, category, subCategory, added, updated, by, mod] =
    columns;

  const upcCode = cleanUpc(upc);
  const classification = cleanClassification(category, subCategory);
  const dateAdded = cleanDate(added, 'Fecha de alta');
  const updatedDate = cleanDate(updated, 'Fecha de modificación');
  const upcDescription = description.trim();

  const observations = [
    upcDescription ? undefined : 'Descripción vacía', // R8
    upcCode.observation,
    ...classification.observations,
    dateAdded.observation,
    updatedDate.observation,
    // R14
    dateAdded.value && updatedDate.value && updatedDate.value < dateAdded.value
      ? 'La fecha de modificación es anterior a la de alta'
      : undefined,
  ].filter((text): text is string => Boolean(text));

  return {
    sourceId: Number(id.trim()),
    upcDescription,
    upcCode: upcCode.value,
    ...classification.value,
    dateAdded: dateAdded.value,
    updatedDate: updatedDate.value,
    addedBy: by.trim(),
    modifiedBy: mod.trim(),
    observations,
  };
}
