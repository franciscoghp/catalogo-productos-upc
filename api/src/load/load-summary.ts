export interface LoadSummary {
  rows: { read: number; new: number; alreadyLoaded: number };
  /** Lo que se creó en esta ejecución */
  created: {
    categories: number;
    subcategories: number;
    products: number;
    users: number;
  };
  /** Lo que hay en la base al terminar */
  totals: {
    categories: number;
    subcategories: number;
    products: number;
    users: number;
  };
  needsReview: {
    id: number;
    upcDescription: string;
    observations: string[];
  }[];
}
