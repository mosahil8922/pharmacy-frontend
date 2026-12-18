export const BATCH_STATUSES = ['Active', 'Near Expiry', 'Expired', 'Depleted'] as const;

export type BatchStatus = (typeof BATCH_STATUSES)[number];

export interface MedicineBatch {
  id: string;
  medicineId: string;
  batchNumber: string;
  manufacturingDate: string;
  expiryDate: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
  supplier: string;
}
