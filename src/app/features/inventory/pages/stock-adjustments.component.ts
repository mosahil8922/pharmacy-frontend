import { Component, computed, inject, signal } from '@angular/core';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { InventoryDialog } from '../inventory-dialog.component';
import {
  AdjustmentDraft,
  adjustmentDirection,
  formatCount,
  formatDisplayDate,
  formValue,
  hasErrors,
  previewStock,
  validateAdjustment,
} from '../inventory.logic';
import {
  ADJUSTMENT_REASONS,
  AdjustmentReason,
  StockDirection,
} from '../models/stock-adjustment.model';
import { InventoryService } from '../inventory.service';

interface Feedback {
  kind: 'success' | 'error';
  message: string;
}

@Component({
  selector: 'app-stock-adjustments',
  imports: [SectionCard, InventoryDialog, SelectMenu],
  templateUrl: './stock-adjustments.component.html',
  host: { class: 'inventory-page' },
})
export class StockAdjustments {
  protected readonly inventory = inject(InventoryService);
  protected readonly reasons = ADJUSTMENT_REASONS;
  protected readonly formValue = formValue;
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;

  protected readonly medicineId = signal('');
  protected readonly batchId = signal('');
  protected readonly quantityText = signal('');
  protected readonly direction = signal<StockDirection>('remove');
  protected readonly reason = signal<AdjustmentReason | ''>('');
  protected readonly notes = signal('');
  protected readonly submitted = signal(false);
  protected readonly confirmOpen = signal(false);
  protected readonly feedback = signal<Feedback | null>(null);

  protected readonly medicineOptions = computed(() =>
    [...this.inventory.medicineViews()].sort((a, b) => a.name.localeCompare(b.name, 'en')),
  );

  protected readonly selectedMedicine = computed(
    () => this.medicineOptions().find((item) => item.id === this.medicineId()) ?? null,
  );

  protected readonly batchOptions = computed(() =>
    this.inventory
      .batchViews()
      .filter((batch) => batch.medicineId === this.medicineId())
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate)),
  );

  protected readonly selectedBatch = computed(
    () => this.batchOptions().find((batch) => batch.id === this.batchId()) ?? null,
  );

  protected readonly allowsIncrease = computed(() => {
    const reason = this.reason();
    return reason === 'Physical Stock Correction' || reason === 'Other';
  });

  protected readonly removalOnly = computed(() => {
    const reason = this.reason();
    return reason === 'Damaged' || reason === 'Expired' || reason === 'Lost';
  });

  protected readonly effectiveDirection = computed(() =>
    adjustmentDirection(this.reason(), this.direction()),
  );

  protected readonly parsedQuantity = computed(() => {
    const text = this.quantityText().trim();
    if (!/^\d+$/.test(text)) {
      return Number.NaN;
    }
    return Number(text);
  });

  protected readonly draft = computed<AdjustmentDraft>(() => ({
    medicineId: this.medicineId(),
    batchId: this.batchId(),
    quantity: this.parsedQuantity(),
    direction: this.direction(),
    reason: this.reason(),
    notes: this.notes(),
  }));

  protected readonly errors = computed(() =>
    this.submitted()
      ? validateAdjustment(this.draft(), this.selectedBatch()?.quantity ?? null)
      : {},
  );

  protected readonly preview = computed(() => {
    const batch = this.selectedBatch();
    if (!batch) {
      return null;
    }
    return previewStock(batch.quantity, this.parsedQuantity(), this.effectiveDirection());
  });

  protected readonly previewLabel = computed(() => {
    const next = this.preview();
    if (next === null) {
      return '—';
    }
    const unit = this.selectedMedicine()?.unit ?? '';
    return `${formatCount(next)} ${unit}`.trim();
  });

  protected setMedicine(value: string): void {
    this.medicineId.set(value);
    if (!this.batchOptions().some((batch) => batch.id === this.batchId())) {
      this.batchId.set('');
    }
  }

  protected setBatch(value: string): void {
    this.batchId.set(value);
  }

  protected setQuantity(value: string): void {
    this.quantityText.set(value);
  }

  protected setDirection(value: string): void {
    if (value === 'add' || value === 'remove') {
      this.direction.set(value);
    }
  }

  protected setReason(value: string): void {
    if ((ADJUSTMENT_REASONS as readonly string[]).includes(value)) {
      this.reason.set(value as AdjustmentReason);
      return;
    }
    this.reason.set('');
  }

  protected setNotes(value: string): void {
    this.notes.set(value);
  }

  protected requestSave(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    if (hasErrors(this.errors())) {
      this.feedback.set({ kind: 'error', message: 'Fix the highlighted fields before saving.' });
      return;
    }
    this.feedback.set(null);
    this.confirmOpen.set(true);
  }

  protected cancelConfirm(): void {
    this.confirmOpen.set(false);
  }

  protected confirmSave(): void {
    const result = this.inventory.adjust(this.draft());
    this.confirmOpen.set(false);
    if (!result.ok) {
      this.feedback.set({ kind: 'error', message: result.message });
      return;
    }
    this.medicineId.set('');
    this.batchId.set('');
    this.quantityText.set('');
    this.direction.set('remove');
    this.reason.set('');
    this.notes.set('');
    this.submitted.set(false);
    this.feedback.set({
      kind: 'success',
      message: `Saved ${result.referenceNumber}. ${result.medicineName} batch ${result.batchNumber} now has ${formatCount(result.currentStock)} ${result.unit}.`,
    });
  }

  protected dismissFeedback(): void {
    this.feedback.set(null);
  }

  protected signedQuantity(direction: StockDirection, quantity: number, unit: string): string {
    const sign = direction === 'add' ? '+' : '−';
    return `${sign}${formatCount(quantity)} ${unit}`;
  }
}
