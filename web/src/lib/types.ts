export type Role = "admin" | "manager";

export interface Product {
  id: number;
  sourceId: number | null;
  upcCode: string | null;
  upcDescription: string;
  categoryCode: string;
  categoryName: string;
  subCategoryCode: string;
  subCategoryName: string;
  dateAdded: string | null;
  updatedDate: string | null;
  addedBy: string;
  modifiedBy: string;
  needsReview: boolean;
  observations: string[];
}

export interface Category {
  code: string;
  name: string;
}

export interface Subcategory {
  code: string;
  name: string;
  categoryCode: string;
}
