import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { medicineBatches } from './data/medicine-batches.mock';
import { inventoryItems } from './data/inventory-items.mock';
import { stockMovements } from './data/stock-movements.mock';
import {
  buildBatchViews,
  buildMedicineViews,
  daysUntil,
  expiryBucket,
  formatInr,
  paginate,
  parseIsoDate,
  previewStock,
  stockStatus,
  validateAdjustment,
} from './inventory.logic';
import { InventoryService } from './inventory.service';

const sampleDay = parseIsoDate('2026-12-18');

describe('inventory stock rules', () => {
  it('keeps sellable stock, expiry buckets, and value aligned with the sample', () => {
    const medicines = buildMedicineViews(inventoryItems, medicineBatches, sampleDay);
    const batches = buildBatchViews(medicineBatches, inventoryItems, sampleDay);

    expect(medicines).toHaveLength(16);
    expect(medicines.reduce((sum, item) => sum + item.available, 0)).toBe(874);
    expect(medicines.reduce((sum, item) => sum + item.value, 0)).toBe(19554);
    expect(medicines.filter((item) => item.status === 'Low Stock')).toHaveLength(5);
    expect(medicines.filter((item) => item.status === 'Out of Stock')).toHaveLength(2);
    expect(medicines.find((item) => item.id === 'med-eye')?.available).toBe(0);
    expect(batches.filter((batch) => batch.status === 'Near Expiry')).toHaveLength(9);
    expect(batches.filter((batch) => batch.status === 'Expired')).toHaveLength(2);
    expect(batches.filter((batch) => batch.bucket === 'd30')).toHaveLength(3);
    expect(batches.filter((batch) => batch.bucket === 'd60')).toHaveLength(3);
    expect(batches.filter((batch) => batch.bucket === 'd90')).toHaveLength(3);
  });

  it('checks each batch history ends on the quantity still on hand', () => {
    for (const batch of medicineBatches) {
      const rows = stockMovements.filter((movement) => movement.batchId === batch.id);
      let stock = 0;
      for (const row of rows) {
        expect(row.previousStock).toBe(stock);
        stock = stock + row.quantityAdded - row.quantityRemoved;
        expect(row.currentStock).toBe(stock);
      }
      expect(stock).toBe(batch.quantity);
    }
  });

  it('classifies stock and expiry at the boundaries', () => {
    expect(stockStatus(0, 10)).toBe('Out of Stock');
    expect(stockStatus(9, 10)).toBe('Low Stock');
    expect(stockStatus(10, 10)).toBe('In Stock');
    expect(daysUntil('2026-12-18', sampleDay)).toBe(0);
    expect(daysUntil('2026-12-17', sampleDay)).toBe(-1);
    expect(expiryBucket(-1, 1)).toBe('expired');
    expect(expiryBucket(-1, 0)).toBe('none');
    expect(expiryBucket(30, 1)).toBe('d30');
    expect(expiryBucket(31, 1)).toBe('d60');
    expect(expiryBucket(90, 1)).toBe('d90');
    expect(expiryBucket(91, 1)).toBe('later');
    expect(previewStock(5, 6, 'remove')).toBeNull();
    expect(previewStock(5, 2, 'add')).toBe(7);
    expect(formatInr(123456.5).replace(/\s/g, '')).toContain('1,23,456.50');
    expect(paginate([1, 2, 3], 4, 2).current).toBe(2);
    expect(paginate([], 1, 8).label).toBe('0 results');
  });

  it('requires a note for Other and blocks a removal past the batch', () => {
    expect(
      validateAdjustment(
        {
          medicineId: 'med-pcm',
          batchId: 'b-pcm-2401',
          quantity: 1,
          direction: 'remove',
          reason: 'Other',
          notes: '   ',
        },
        80,
      ).notes,
    ).toBeTruthy();
    expect(
      validateAdjustment(
        {
          medicineId: 'med-pcm',
          batchId: 'b-pcm-2401',
          quantity: 81,
          direction: 'remove',
          reason: 'Lost',
          notes: '',
        },
        80,
      ).quantity,
    ).toBeTruthy();
  });
});

describe('InventoryService adjustments', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  function service(): InventoryService {
    return TestBed.inject(InventoryService);
  }

  it('removes damaged stock and records the movement', () => {
    const inventory = service();
    const result = inventory.adjust({
      medicineId: 'med-pcm',
      batchId: 'b-pcm-2401',
      quantity: 5,
      direction: 'remove',
      reason: 'Damaged',
      notes: 'Broken strips',
    });

    expect(result.ok).toBe(true);
    expect(inventory.batchViews().find((batch) => batch.id === 'b-pcm-2401')?.quantity).toBe(75);
    expect(inventory.medicineViews().find((item) => item.id === 'med-pcm')?.available).toBe(93);
    if (result.ok) {
      const movement = inventory
        .movementViews()
        .find((row) => row.referenceNumber === result.referenceNumber);
      expect(movement?.quantityRemoved).toBe(5);
      expect(movement?.previousStock).toBe(80);
      expect(movement?.currentStock).toBe(75);
    }
  });

  it('rejects a removal larger than the batch and leaves stock unchanged', () => {
    const inventory = service();
    const result = inventory.adjust({
      medicineId: 'med-pcm',
      batchId: 'b-pcm-2401',
      quantity: 81,
      direction: 'remove',
      reason: 'Lost',
      notes: '',
    });

    expect(result.ok).toBe(false);
    expect(inventory.batchViews().find((batch) => batch.id === 'b-pcm-2401')?.quantity).toBe(80);
  });

  it('treats damaged stock as a removal even when the draft says add', () => {
    const inventory = service();
    const result = inventory.adjust({
      medicineId: 'med-azi',
      batchId: 'b-azi-055',
      quantity: 4,
      direction: 'add',
      reason: 'Damaged',
      notes: '',
    });

    expect(result.ok).toBe(false);
    expect(inventory.batchViews().find((batch) => batch.id === 'b-azi-055')?.quantity).toBe(0);
  });

  it('adds stock for a physical correction', () => {
    const inventory = service();
    const result = inventory.adjust({
      medicineId: 'med-azi',
      batchId: 'b-azi-055',
      quantity: 4,
      direction: 'add',
      reason: 'Physical Stock Correction',
      notes: 'Found a missed strip',
    });

    expect(result.ok).toBe(true);
    const medicine = inventory.medicineViews().find((item) => item.id === 'med-azi');
    expect(medicine?.available).toBe(4);
    expect(medicine?.status).toBe('Low Stock');
  });
});
