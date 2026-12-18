export const MOVEMENT_TYPES = [
  'Purchase',
  'Sale',
  'Sales Return',
  'Purchase Return',
  'Stock Adjustment',
] as const;

export type MovementType = (typeof MOVEMENT_TYPES)[number];

export interface StockMovement {
  id: string;
  date: string;
  medicineId: string;
  batchId: string;
  type: MovementType;
  quantityAdded: number;
  quantityRemoved: number;
  previousStock: number;
  currentStock: number;
  referenceNumber: string;
}
