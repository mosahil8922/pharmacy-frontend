export const ADJUSTMENT_REASONS = [
  'Damaged',
  'Expired',
  'Lost',
  'Physical Stock Correction',
  'Other',
] as const;

export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];

export type StockDirection = 'add' | 'remove';

export interface StockAdjustment {
  id: string;
  medicineId: string;
  batchId: string;
  quantity: number;
  direction: StockDirection;
  reason: AdjustmentReason;
  notes: string;
  createdAt: string;
  referenceNumber: string;
}
