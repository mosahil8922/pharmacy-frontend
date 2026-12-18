import { Injectable, computed, signal } from '@angular/core';

import { inventoryItems } from './data/inventory-items.mock';
import { medicineBatches } from './data/medicine-batches.mock';
import { stockAdjustments } from './data/stock-adjustments.mock';
import { stockMovements } from './data/stock-movements.mock';
import {
  AdjustmentDraft,
  BatchView,
  MedicineStockView,
  adjustmentDirection,
  buildAdjustmentViews,
  buildBatchViews,
  buildMedicineViews,
  buildMovementViews,
  firstError,
  hasErrors,
  nextAdjustmentReference,
  previewStock,
  startOfDay,
  stockTone,
  toIsoDate,
  validateAdjustment,
} from './inventory.logic';
import { InventoryItem, StockStatus } from './models/inventory-item.model';
import { MedicineBatch } from './models/medicine-batch.model';
import { StockAdjustment } from './models/stock-adjustment.model';
import { StockMovement } from './models/stock-movement.model';
import { StatusTone } from '../../shared/models/status-tone';

export interface StatusSlice {
  status: StockStatus;
  count: number;
  percent: number;
  tone: StatusTone;
}

export interface InventoryOverview {
  totalMedicines: number;
  totalStock: number;
  lowStock: number;
  outOfStock: number;
  nearExpiry: number;
  expired: number;
  inventoryValue: number;
  statusRows: readonly StatusSlice[];
  recent: readonly MedicineStockView[];
  lowStockItems: readonly MedicineStockView[];
  expiring: readonly BatchView[];
}

export type AdjustResult =
  | {
      ok: true;
      referenceNumber: string;
      currentStock: number;
      medicineName: string;
      batchNumber: string;
      unit: string;
    }
  | { ok: false; message: string };

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly today = startOfDay(new Date());
  private readonly items = signal<InventoryItem[]>(
    structuredClone(inventoryItems) as InventoryItem[],
  );
  private readonly batches = signal<MedicineBatch[]>(
    structuredClone(medicineBatches) as MedicineBatch[],
  );
  private readonly adjustmentRows = signal<StockAdjustment[]>(
    structuredClone(stockAdjustments) as StockAdjustment[],
  );
  private readonly movementRows = signal<StockMovement[]>(
    structuredClone(stockMovements) as StockMovement[],
  );

  readonly medicineViews = computed(() =>
    buildMedicineViews(this.items(), this.batches(), this.today),
  );
  readonly batchViews = computed(() => buildBatchViews(this.batches(), this.items(), this.today));
  readonly movementViews = computed(() =>
    buildMovementViews(this.movementRows(), this.items(), this.batches()),
  );
  readonly adjustmentViews = computed(() =>
    buildAdjustmentViews(this.adjustmentRows(), this.items(), this.batches()),
  );
  readonly categories = computed(() => uniqueSorted(this.items().map((item) => item.category)));
  readonly companies = computed(() => uniqueSorted(this.items().map((item) => item.company)));
  readonly overview = computed(() => this.buildOverview());

  adjust(draft: AdjustmentDraft): AdjustResult {
    const batch = this.batches().find(
      (entry) => entry.id === draft.batchId && entry.medicineId === draft.medicineId,
    );
    const medicine = this.items().find((entry) => entry.id === draft.medicineId);
    const errors = validateAdjustment(draft, batch ? batch.quantity : null);
    if (!batch || !medicine || hasErrors(errors)) {
      return {
        ok: false,
        message: batch && medicine ? firstError(errors) : 'Select a medicine and batch.',
      };
    }
    const direction = adjustmentDirection(draft.reason, draft.direction);
    const nextQuantity = previewStock(batch.quantity, draft.quantity, direction);
    if (draft.reason === '' || nextQuantity === null) {
      return { ok: false, message: firstError(errors) };
    }
    const today = toIsoDate(new Date());
    const referenceNumber = nextAdjustmentReference(this.adjustmentRows());
    const notes = draft.notes.trim();
    const adjustment: StockAdjustment = {
      id: `adj-${crypto.randomUUID()}`,
      medicineId: draft.medicineId,
      batchId: draft.batchId,
      quantity: draft.quantity,
      direction,
      reason: draft.reason,
      notes,
      createdAt: today,
      referenceNumber,
    };
    const movement: StockMovement = {
      id: `mov-${crypto.randomUUID()}`,
      date: today,
      medicineId: draft.medicineId,
      batchId: draft.batchId,
      type: 'Stock Adjustment',
      quantityAdded: direction === 'add' ? draft.quantity : 0,
      quantityRemoved: direction === 'remove' ? draft.quantity : 0,
      previousStock: batch.quantity,
      currentStock: nextQuantity,
      referenceNumber,
    };
    this.batches.update((rows) =>
      rows.map((entry) => (entry.id === batch.id ? { ...entry, quantity: nextQuantity } : entry)),
    );
    this.items.update((rows) =>
      rows.map((entry) => (entry.id === medicine.id ? { ...entry, updatedAt: today } : entry)),
    );
    this.adjustmentRows.update((rows) => [...rows, adjustment]);
    this.movementRows.update((rows) => [...rows, movement]);
    return {
      ok: true,
      referenceNumber,
      currentStock: nextQuantity,
      medicineName: medicine.name,
      batchNumber: batch.batchNumber,
      unit: medicine.unit,
    };
  }

  private buildOverview(): InventoryOverview {
    const medicines = this.medicineViews();
    const batches = this.batchViews();
    const total = medicines.length;
    const count = (status: StockStatus) =>
      medicines.filter((item) => item.status === status).length;
    const statusRows = (['In Stock', 'Low Stock', 'Out of Stock'] as const).map((status) => {
      const value = count(status);
      return {
        status,
        count: value,
        percent: total === 0 ? 0 : Math.round((value / total) * 100),
        tone: stockTone(status),
      };
    });
    return {
      totalMedicines: total,
      totalStock: medicines.reduce((sum, item) => sum + item.available, 0),
      lowStock: count('Low Stock'),
      outOfStock: count('Out of Stock'),
      nearExpiry: batches.filter((batch) => batch.status === 'Near Expiry').length,
      expired: batches.filter((batch) => batch.status === 'Expired').length,
      inventoryValue: medicines.reduce((sum, item) => sum + item.value, 0),
      statusRows,
      recent: [...medicines]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.name.localeCompare(b.name))
        .slice(0, 5),
      lowStockItems: medicines
        .filter((item) => item.status !== 'In Stock')
        .sort((a, b) => b.shortage - a.shortage || a.name.localeCompare(b.name))
        .slice(0, 5),
      expiring: batches
        .filter(
          (batch) => batch.bucket === 'd30' || batch.bucket === 'd60' || batch.bucket === 'd90',
        )
        .sort((a, b) => a.daysLeft - b.daysLeft)
        .slice(0, 5),
    };
  }
}

function uniqueSorted(values: readonly string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, 'en'));
}
