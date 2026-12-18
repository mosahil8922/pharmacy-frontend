import { StatusTone } from '../../shared/models/status-tone';
import { AdjustmentReason, StockAdjustment, StockDirection } from './models/stock-adjustment.model';
import { BatchStatus, MedicineBatch } from './models/medicine-batch.model';
import { InventoryItem, StockStatus } from './models/inventory-item.model';
import { MovementType, StockMovement } from './models/stock-movement.model';

export const INVENTORY_PAGE_SIZE = 8;
export const NEAR_EXPIRY_DAYS = 90;

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const counts = new Intl.NumberFormat('en-IN');
const dates = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export type ExpiryBucket = 'expired' | 'd30' | 'd60' | 'd90' | 'later' | 'none';

export interface MovementStep {
  id: string;
  date: string;
  medicineId: string;
  batchId: string;
  type: MovementType;
  quantityAdded: number;
  quantityRemoved: number;
  referenceNumber: string;
}

export interface MedicineStockView {
  id: string;
  name: string;
  category: string;
  company: string;
  unit: string;
  minimumStock: number;
  updatedAt: string;
  available: number;
  batchCount: number;
  status: StockStatus;
  tone: StatusTone;
  value: number;
  shortage: number;
}

export interface BatchView {
  id: string;
  medicineId: string;
  medicineName: string;
  unit: string;
  batchNumber: string;
  manufacturingDate: string;
  expiryDate: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
  supplier: string;
  status: BatchStatus;
  tone: StatusTone;
  daysLeft: number;
  bucket: ExpiryBucket;
}

export interface MovementView {
  id: string;
  date: string;
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNumber: string;
  type: MovementType;
  tone: StatusTone;
  quantityAdded: number;
  quantityRemoved: number;
  previousStock: number;
  currentStock: number;
  referenceNumber: string;
}

export interface AdjustmentView {
  id: string;
  date: string;
  medicineName: string;
  batchNumber: string;
  unit: string;
  quantity: number;
  direction: StockDirection;
  reason: AdjustmentReason;
  notes: string;
  referenceNumber: string;
}

export interface AdjustmentDraft {
  medicineId: string;
  batchId: string;
  quantity: number;
  direction: StockDirection;
  reason: AdjustmentReason | '';
  notes: string;
}

export interface AdjustmentErrors {
  medicineId?: string;
  batchId?: string;
  quantity?: string;
  reason?: string;
  notes?: string;
}

export interface Page<T> {
  rows: readonly T[];
  pageCount: number;
  current: number;
  label: string;
}

export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysUntil(iso: string, today: Date): number {
  const expiry = parseIsoDate(iso);
  const start = startOfDay(today);
  return Math.round((expiry.getTime() - start.getTime()) / 86_400_000);
}

export function formatInr(amount: number): string {
  return inr.format(amount);
}

export function formatCount(value: number): string {
  return counts.format(value);
}

export function formatDisplayDate(iso: string): string {
  return dates.format(parseIsoDate(iso));
}

export function formValue(event: Event): string {
  const target = event.target;
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  ) {
    return target.value;
  }
  return '';
}

export function stockStatus(available: number, minimum: number): StockStatus {
  if (available <= 0) {
    return 'Out of Stock';
  }
  if (available < minimum) {
    return 'Low Stock';
  }
  return 'In Stock';
}

export function stockTone(status: StockStatus): StatusTone {
  switch (status) {
    case 'In Stock':
      return 'success';
    case 'Low Stock':
      return 'warning';
    case 'Out of Stock':
      return 'danger';
  }
}

export function batchStatus(quantity: number, daysLeft: number): BatchStatus {
  if (quantity <= 0) {
    return 'Depleted';
  }
  if (daysLeft < 0) {
    return 'Expired';
  }
  if (daysLeft <= NEAR_EXPIRY_DAYS) {
    return 'Near Expiry';
  }
  return 'Active';
}

export function batchTone(status: BatchStatus): StatusTone {
  switch (status) {
    case 'Active':
      return 'success';
    case 'Near Expiry':
      return 'warning';
    case 'Expired':
      return 'danger';
    case 'Depleted':
      return 'neutral';
  }
}

export function expiryBucket(daysLeft: number, quantity: number): ExpiryBucket {
  if (quantity <= 0) {
    return 'none';
  }
  if (daysLeft < 0) {
    return 'expired';
  }
  if (daysLeft <= 30) {
    return 'd30';
  }
  if (daysLeft <= 60) {
    return 'd60';
  }
  if (daysLeft <= NEAR_EXPIRY_DAYS) {
    return 'd90';
  }
  return 'later';
}

export function movementTone(type: MovementType): StatusTone {
  switch (type) {
    case 'Purchase':
    case 'Sales Return':
      return 'success';
    case 'Purchase Return':
    case 'Stock Adjustment':
      return 'warning';
    case 'Sale':
      return 'neutral';
  }
}

export function isSellable(expiryDate: string, today: Date): boolean {
  return daysUntil(expiryDate, today) >= 0;
}

export function buildBatchViews(
  batches: readonly MedicineBatch[],
  medicines: readonly InventoryItem[],
  today: Date,
): BatchView[] {
  const names = new Map(medicines.map((item) => [item.id, item]));
  return batches.map((batch) => {
    const medicine = names.get(batch.medicineId);
    const daysLeft = daysUntil(batch.expiryDate, today);
    const status = batchStatus(batch.quantity, daysLeft);
    return {
      id: batch.id,
      medicineId: batch.medicineId,
      medicineName: medicine?.name ?? 'Unknown medicine',
      unit: medicine?.unit ?? '',
      batchNumber: batch.batchNumber,
      manufacturingDate: batch.manufacturingDate,
      expiryDate: batch.expiryDate,
      quantity: batch.quantity,
      purchasePrice: batch.purchasePrice,
      sellingPrice: batch.sellingPrice,
      supplier: batch.supplier,
      status,
      tone: batchTone(status),
      daysLeft,
      bucket: expiryBucket(daysLeft, batch.quantity),
    };
  });
}

export function buildMedicineViews(
  medicines: readonly InventoryItem[],
  batches: readonly MedicineBatch[],
  today: Date,
): MedicineStockView[] {
  return medicines.map((item) => {
    const own = batches.filter((batch) => batch.medicineId === item.id);
    const sellable = own.filter((batch) => isSellable(batch.expiryDate, today));
    const available = sellable.reduce((sum, batch) => sum + batch.quantity, 0);
    const status = stockStatus(available, item.minimumStock);
    return {
      id: item.id,
      name: item.name,
      category: item.category,
      company: item.company,
      unit: item.unit,
      minimumStock: item.minimumStock,
      updatedAt: item.updatedAt,
      available,
      batchCount: own.length,
      status,
      tone: stockTone(status),
      value: sellable.reduce((sum, batch) => sum + batch.quantity * batch.purchasePrice, 0),
      shortage: Math.max(0, item.minimumStock - available),
    };
  });
}

export function buildMovementViews(
  movements: readonly StockMovement[],
  medicines: readonly InventoryItem[],
  batches: readonly MedicineBatch[],
): MovementView[] {
  const names = new Map(medicines.map((item) => [item.id, item.name]));
  const batchNumbers = new Map(batches.map((batch) => [batch.id, batch.batchNumber]));
  return movements
    .map((movement, index) => ({ movement, index }))
    .sort((a, b) => b.movement.date.localeCompare(a.movement.date) || b.index - a.index)
    .map(({ movement }) => ({
      id: movement.id,
      date: movement.date,
      medicineId: movement.medicineId,
      medicineName: names.get(movement.medicineId) ?? 'Unknown medicine',
      batchId: movement.batchId,
      batchNumber: batchNumbers.get(movement.batchId) ?? movement.batchId,
      type: movement.type,
      tone: movementTone(movement.type),
      quantityAdded: movement.quantityAdded,
      quantityRemoved: movement.quantityRemoved,
      previousStock: movement.previousStock,
      currentStock: movement.currentStock,
      referenceNumber: movement.referenceNumber,
    }));
}

export function buildAdjustmentViews(
  adjustments: readonly StockAdjustment[],
  medicines: readonly InventoryItem[],
  batches: readonly MedicineBatch[],
): AdjustmentView[] {
  const names = new Map(medicines.map((item) => [item.id, item]));
  const batchNumbers = new Map(batches.map((batch) => [batch.id, batch]));
  return adjustments
    .map((adjustment, index) => ({ adjustment, index }))
    .sort(
      (a, b) => b.adjustment.createdAt.localeCompare(a.adjustment.createdAt) || b.index - a.index,
    )
    .map(({ adjustment }) => {
      const medicine = names.get(adjustment.medicineId);
      const batch = batchNumbers.get(adjustment.batchId);
      return {
        id: adjustment.id,
        date: adjustment.createdAt,
        medicineName: medicine?.name ?? 'Unknown medicine',
        batchNumber: batch?.batchNumber ?? adjustment.batchId,
        unit: medicine?.unit ?? '',
        quantity: adjustment.quantity,
        direction: adjustment.direction,
        reason: adjustment.reason,
        notes: adjustment.notes,
        referenceNumber: adjustment.referenceNumber,
      };
    });
}

export function adjustmentDirection(
  reason: AdjustmentReason | '',
  chosen: StockDirection,
): StockDirection {
  if (reason === 'Damaged' || reason === 'Expired' || reason === 'Lost') {
    return 'remove';
  }
  return chosen;
}

export function previewStock(
  current: number,
  quantity: number,
  direction: StockDirection,
): number | null {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return null;
  }
  const next = direction === 'add' ? current + quantity : current - quantity;
  return next < 0 ? null : next;
}

export function validateAdjustment(
  draft: AdjustmentDraft,
  currentStock: number | null,
): AdjustmentErrors {
  const errors: AdjustmentErrors = {};
  if (!draft.medicineId) {
    errors.medicineId = 'Select a medicine.';
  }
  if (!draft.batchId) {
    errors.batchId = 'Select a batch.';
  }
  if (!Number.isInteger(draft.quantity) || draft.quantity < 1 || draft.quantity > 100_000) {
    errors.quantity = 'Enter a whole quantity from 1 to 1,00,000.';
  } else if (
    adjustmentDirection(draft.reason, draft.direction) === 'remove' &&
    currentStock !== null &&
    draft.quantity > currentStock
  ) {
    errors.quantity = `Only ${formatCount(currentStock)} available in this batch.`;
  }
  if (!draft.reason) {
    errors.reason = 'Select a reason.';
  }
  const notes = draft.notes.trim();
  if (draft.reason === 'Other' && notes.length === 0) {
    errors.notes = 'Add a note for this adjustment.';
  } else if (notes.length > 240) {
    errors.notes = 'Keep the note under 240 characters.';
  }
  return errors;
}

export function hasErrors(errors: AdjustmentErrors): boolean {
  return Object.values(errors).some((message) => message !== undefined);
}

export function firstError(errors: AdjustmentErrors): string {
  return (
    errors.medicineId ??
    errors.batchId ??
    errors.quantity ??
    errors.reason ??
    errors.notes ??
    'Check the adjustment and try again.'
  );
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  const end = Math.min(items.length, start + pageSize);
  return {
    rows: items.slice(start, start + pageSize),
    pageCount,
    current,
    label:
      items.length === 0
        ? '0 results'
        : `${formatCount(start + 1)}–${formatCount(end)} of ${formatCount(items.length)}`,
  };
}

export function applyMovementSteps(
  steps: readonly MovementStep[],
  expectedFinal: number,
  label: string,
): StockMovement[] {
  let stock = 0;
  let previousDate = '';
  const rows = steps.map((step) => {
    if (previousDate && step.date < previousDate) {
      throw new Error(`${label} dates are out of order`);
    }
    previousDate = step.date;
    const adds = step.quantityAdded > 0;
    const removes = step.quantityRemoved > 0;
    if (
      !Number.isInteger(step.quantityAdded) ||
      !Number.isInteger(step.quantityRemoved) ||
      step.quantityAdded < 0 ||
      step.quantityRemoved < 0 ||
      adds === removes
    ) {
      throw new Error(`${label} movement ${step.id} must either add or remove stock`);
    }
    const previousStock = stock;
    stock = previousStock + step.quantityAdded - step.quantityRemoved;
    if (stock < 0) {
      throw new Error(`${label} goes negative at ${step.referenceNumber}`);
    }
    return { ...step, previousStock, currentStock: stock };
  });
  if (stock !== expectedFinal) {
    throw new Error(`${label} history ends at ${stock}, expected ${expectedFinal}`);
  }
  return rows;
}

export function nextAdjustmentReference(existing: readonly StockAdjustment[]): string {
  const max = existing.reduce((peak, row) => {
    const value = Number(row.referenceNumber.replace('ADJ-', ''));
    return Number.isFinite(value) ? Math.max(peak, value) : peak;
  }, 1000);
  return `ADJ-${max + 1}`;
}
