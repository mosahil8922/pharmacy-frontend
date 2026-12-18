import { StockAdjustment } from '../models/stock-adjustment.model';

export const stockAdjustments: readonly StockAdjustment[] = [
  {
    id: 'adj-1001',
    medicineId: 'med-cet',
    batchId: 'b-cet-114',
    quantity: 4,
    direction: 'remove',
    reason: 'Damaged',
    notes: 'Crushed strips found during the counter check.',
    createdAt: '2026-12-02',
    referenceNumber: 'ADJ-1001',
  },
  {
    id: 'adj-1002',
    medicineId: 'med-ins',
    batchId: 'b-in-390',
    quantity: 2,
    direction: 'remove',
    reason: 'Expired',
    notes: 'Cold-chain vials past expiry removed from the fridge.',
    createdAt: '2026-12-01',
    referenceNumber: 'ADJ-1002',
  },
  {
    id: 'adj-1003',
    medicineId: 'med-ibu',
    batchId: 'b-ibu-220',
    quantity: 8,
    direction: 'add',
    reason: 'Physical Stock Correction',
    notes: 'Physical count was 8 strips higher than the register.',
    createdAt: '2026-12-05',
    referenceNumber: 'ADJ-1003',
  },
];
