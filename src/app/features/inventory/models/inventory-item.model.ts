export const STOCK_STATUSES = ['In Stock', 'Low Stock', 'Out of Stock'] as const;

export type StockStatus = (typeof STOCK_STATUSES)[number];

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  company: string;
  unit: string;
  minimumStock: number;
  updatedAt: string;
}
