import { applyMovementSteps, MovementStep } from '../inventory.logic';
import { StockMovement } from '../models/stock-movement.model';
import { MovementType } from '../models/stock-movement.model';
import { inventoryItems } from './inventory-items.mock';
import { medicineBatches } from './medicine-batches.mock';
import { stockAdjustments } from './stock-adjustments.mock';

const steps: readonly MovementStep[] = [
  step('mov-pcm-1', '2026-06-02', 'med-pcm', 'b-pcm-2401', 'Purchase', 120, 0, 'PO-1144'),
  step('mov-pcm-2', '2026-11-18', 'med-pcm', 'b-pcm-2401', 'Sale', 0, 30, 'INV-23640'),
  step('mov-pcm-3', '2026-12-17', 'med-pcm', 'b-pcm-2401', 'Sale', 0, 10, 'INV-24018'),
  step('mov-pcm2-1', '2025-11-12', 'med-pcm', 'b-pcm-2311', 'Purchase', 40, 0, 'PO-1098'),
  step('mov-pcm2-2', '2026-12-10', 'med-pcm', 'b-pcm-2311', 'Sale', 0, 22, 'INV-23980'),
  step('mov-amx-1', '2026-08-04', 'med-amx', 'b-amx-208', 'Purchase', 30, 0, 'PO-1166'),
  step('mov-amx-2', '2026-12-16', 'med-amx', 'b-amx-208', 'Sale', 0, 22, 'INV-24011'),
  step('mov-cet-1', '2026-04-02', 'med-cet', 'b-cet-114', 'Purchase', 20, 0, 'PO-1120'),
  step('mov-cet-2', '2026-12-02', 'med-cet', 'b-cet-114', 'Stock Adjustment', 0, 4, 'ADJ-1001'),
  step('mov-cet-3', '2026-12-15', 'med-cet', 'b-cet-114', 'Sale', 0, 10, 'INV-24004'),
  step('mov-ors-1', '2026-05-09', 'med-ors', 'b-ors-915', 'Purchase', 40, 0, 'PO-1133'),
  step('mov-ors-2', '2026-12-14', 'med-ors', 'b-ors-915', 'Sale', 0, 25, 'INV-24002'),
  step('mov-azi-1', '2026-07-01', 'med-azi', 'b-azi-055', 'Purchase', 12, 0, 'PO-1150'),
  step('mov-azi-2', '2026-12-10', 'med-azi', 'b-azi-055', 'Sale', 0, 12, 'INV-23970'),
  step('mov-in1-1', '2026-08-19', 'med-ins', 'b-in-441', 'Purchase', 10, 0, 'PO-1168'),
  step('mov-in1-2', '2026-12-12', 'med-ins', 'b-in-441', 'Sale', 0, 4, 'INV-23995'),
  step('mov-in2-1', '2025-11-02', 'med-ins', 'b-in-390', 'Purchase', 6, 0, 'PO-1088'),
  step('mov-in2-2', '2026-12-01', 'med-ins', 'b-in-390', 'Stock Adjustment', 0, 2, 'ADJ-1002'),
  step('mov-sb1-1', '2026-06-21', 'med-sal', 'b-sb-077', 'Purchase', 15, 0, 'PO-1148'),
  step('mov-sb1-2', '2026-12-11', 'med-sal', 'b-sb-077', 'Sale', 0, 6, 'INV-23988'),
  step('mov-sb2-1', '2026-10-03', 'med-sal', 'b-sb-102', 'Purchase', 20, 0, 'PO-1175'),
  step('mov-pan-1', '2026-09-15', 'med-pan', 'b-pan-330', 'Purchase', 160, 0, 'PO-1172'),
  step('mov-pan-2', '2026-10-02', 'med-pan', 'b-pan-330', 'Purchase Return', 0, 10, 'PR-088'),
  step('mov-pan-3', '2026-12-09', 'med-pan', 'b-pan-330', 'Sale', 0, 10, 'INV-23940'),
  step('mov-met1-1', '2026-10-01', 'med-met', 'b-met-501', 'Purchase', 100, 0, 'PO-1176'),
  step('mov-met1-2', '2026-11-12', 'med-met', 'b-met-501', 'Sale', 0, 20, 'INV-23810'),
  step('mov-met1-3', '2026-11-14', 'med-met', 'b-met-501', 'Sales Return', 5, 0, 'SR-240'),
  step('mov-met1-4', '2026-12-02', 'med-met', 'b-met-501', 'Purchase', 30, 0, 'PO-1188'),
  step('mov-met1-5', '2026-12-08', 'med-met', 'b-met-501', 'Sale', 0, 5, 'INV-23920'),
  step('mov-met2-1', '2026-06-18', 'med-met', 'b-met-488', 'Purchase', 90, 0, 'PO-1149'),
  step('mov-ibu-1', '2026-07-22', 'med-ibu', 'b-ibu-220', 'Purchase', 40, 0, 'PO-1155'),
  step('mov-ibu-2', '2026-12-05', 'med-ibu', 'b-ibu-220', 'Stock Adjustment', 8, 0, 'ADJ-1003'),
  step('mov-ibu-3', '2026-12-18', 'med-ibu', 'b-ibu-220', 'Sale', 0, 3, 'INV-24020'),
  step('mov-syr-1', '2026-04-11', 'med-syr', 'b-syr-018', 'Purchase', 18, 0, 'PO-1128'),
  step('mov-syr-2', '2026-12-07', 'med-syr', 'b-syr-018', 'Sale', 0, 14, 'INV-23910'),
  step('mov-gel-1', '2026-08-30', 'med-gel', 'b-gel-090', 'Purchase', 22, 0, 'PO-1169'),
  step('mov-eye-1', '2026-01-20', 'med-eye', 'b-eye-014', 'Purchase', 12, 0, 'PO-1110'),
  step('mov-eye-2', '2026-09-02', 'med-eye', 'b-eye-014', 'Sale', 0, 5, 'INV-23200'),
  step('mov-ome1-1', '2026-05-16', 'med-ome', 'b-ome-276', 'Purchase', 24, 0, 'PO-1138'),
  step('mov-ome1-2', '2026-12-04', 'med-ome', 'b-ome-276', 'Sale', 0, 8, 'INV-23880'),
  step('mov-ome2-1', '2026-11-22', 'med-ome', 'b-ome-301', 'Purchase', 60, 0, 'PO-1186'),
  step('mov-aml1-1', '2026-02-14', 'med-aml', 'b-aml-144', 'Purchase', 10, 0, 'PO-1118'),
  step('mov-aml1-2', '2026-12-03', 'med-aml', 'b-aml-144', 'Sale', 0, 7, 'INV-23870'),
  step('mov-aml2-1', '2026-09-28', 'med-aml', 'b-aml-160', 'Purchase', 40, 0, 'PO-1174'),
  step('mov-dol1-1', '2026-11-01', 'med-dolo', 'b-dol-880', 'Purchase', 180, 0, 'PO-1182'),
  step('mov-dol1-2', '2026-12-18', 'med-dolo', 'b-dol-880', 'Sale', 0, 20, 'INV-24019'),
  step('mov-dol2-1', '2026-03-25', 'med-dolo', 'b-dol-812', 'Purchase', 50, 0, 'PO-1124'),
  step('mov-dol2-2', '2026-11-20', 'med-dolo', 'b-dol-812', 'Sale', 0, 30, 'INV-23750'),
  step('mov-dol2-3', '2026-12-13', 'med-dolo', 'b-dol-812', 'Sales Return', 2, 0, 'SR-252'),
];

export const stockMovements: readonly StockMovement[] = medicineBatches.flatMap((batch) => {
  const batchSteps = steps.filter((entry) => entry.batchId === batch.id);
  if (batchSteps.length === 0) {
    throw new Error(`No movements for ${batch.batchNumber}`);
  }
  for (const entry of batchSteps) {
    if (entry.medicineId !== batch.medicineId) {
      throw new Error(`${entry.id} does not belong to ${batch.batchNumber}`);
    }
  }
  return applyMovementSteps(batchSteps, batch.quantity, batch.batchNumber);
});

assertFixtures();

function step(
  id: string,
  date: string,
  medicineId: string,
  batchId: string,
  type: MovementType,
  quantityAdded: number,
  quantityRemoved: number,
  referenceNumber: string,
): MovementStep {
  return {
    id,
    date,
    medicineId,
    batchId,
    type,
    quantityAdded,
    quantityRemoved,
    referenceNumber,
  };
}

function assertFixtures(): void {
  const batchIds = new Set(medicineBatches.map((batch) => batch.id));
  const medicineIds = new Set(inventoryItems.map((item) => item.id));
  for (const entry of steps) {
    if (!batchIds.has(entry.batchId) || !medicineIds.has(entry.medicineId)) {
      throw new Error(`Movement ${entry.id} points at an unknown medicine or batch`);
    }
  }
  for (const batch of medicineBatches) {
    if (batch.manufacturingDate > batch.expiryDate || batch.quantity < 0) {
      throw new Error(`${batch.batchNumber} has an invalid date or quantity`);
    }
    if (!medicineIds.has(batch.medicineId)) {
      throw new Error(`${batch.batchNumber} has no medicine`);
    }
  }
  for (const item of inventoryItems) {
    if (item.minimumStock < 0) {
      throw new Error(`${item.name} has a negative minimum`);
    }
    const latest = stockMovements
      .filter((movement) => movement.medicineId === item.id)
      .map((movement) => movement.date)
      .sort()
      .at(-1);
    if (latest !== item.updatedAt) {
      throw new Error(`${item.name} updatedAt is ${item.updatedAt}, latest movement is ${latest}`);
    }
  }
  for (const adjustment of stockAdjustments) {
    const movement = stockMovements.find(
      (entry) => entry.referenceNumber === adjustment.referenceNumber,
    );
    if (!movement || movement.type !== 'Stock Adjustment') {
      throw new Error(`Missing stock movement for ${adjustment.referenceNumber}`);
    }
    if (
      movement.medicineId !== adjustment.medicineId ||
      movement.batchId !== adjustment.batchId ||
      movement.date !== adjustment.createdAt
    ) {
      throw new Error(`${adjustment.referenceNumber} does not match its movement`);
    }
    const added = adjustment.direction === 'add' ? adjustment.quantity : 0;
    const removed = adjustment.direction === 'remove' ? adjustment.quantity : 0;
    if (movement.quantityAdded !== added || movement.quantityRemoved !== removed) {
      throw new Error(`${adjustment.referenceNumber} quantity does not match its movement`);
    }
  }
}
