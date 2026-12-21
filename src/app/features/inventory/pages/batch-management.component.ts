import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { map } from 'rxjs';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { InventoryDialog } from '../inventory-dialog.component';
import { formatCount, formatDisplayDate, formatInr, formValue } from '../inventory.logic';
import { BATCH_STATUSES, BatchStatus } from '../models/medicine-batch.model';
import { InventoryService } from '../inventory.service';

@Component({
  selector: 'app-batch-management',
  imports: [LucideDynamicIcon, SectionCard, StatusBadge, InventoryDialog, SelectMenu],
  templateUrl: './batch-management.component.html',
  host: { class: 'inventory-page' },
})
export class BatchManagement {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly inventory = inject(InventoryService);
  protected readonly statuses = BATCH_STATUSES;
  protected readonly formValue = formValue;
  protected readonly formatCount = formatCount;
  protected readonly formatInr = formatInr;
  protected readonly formatDate = formatDisplayDate;

  protected readonly query = signal('');
  protected readonly medicineId = signal(
    this.route.snapshot.queryParamMap.get('medicine') ?? 'all',
  );
  protected readonly status = signal<'all' | BatchStatus>('all');
  private readonly pickedId = signal<string | null>(null);
  private readonly requestedId = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('batch'))),
    { initialValue: this.route.snapshot.queryParamMap.get('batch') },
  );

  protected readonly medicineOptions = computed(() =>
    [...this.inventory.medicineViews()].sort((a, b) => a.name.localeCompare(b.name, 'en')),
  );

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const medicineId = this.medicineId();
    const status = this.status();
    return this.inventory
      .batchViews()
      .filter((batch) => {
        const haystack = `${batch.medicineName} ${batch.batchNumber}`.toLowerCase();
        return (
          (medicineId === 'all' || batch.medicineId === medicineId) &&
          (status === 'all' || batch.status === status) &&
          (query.length === 0 || haystack.includes(query))
        );
      })
      .sort(
        (a, b) =>
          a.expiryDate.localeCompare(b.expiryDate) || a.batchNumber.localeCompare(b.batchNumber),
      );
  });

  protected readonly openBatch = computed(() => {
    const id = this.pickedId() ?? this.requestedId();
    if (!id) {
      return null;
    }
    return this.inventory.batchViews().find((batch) => batch.id === id) ?? null;
  });

  protected setQuery(value: string): void {
    this.query.set(value);
  }

  protected setMedicine(value: string): void {
    this.medicineId.set(value);
  }

  protected setStatus(value: string): void {
    if (value === 'all' || (BATCH_STATUSES as readonly string[]).includes(value)) {
      this.status.set(value as 'all' | BatchStatus);
    }
  }

  protected openDetails(id: string): void {
    this.pickedId.set(id);
  }

  protected closeDetails(): void {
    this.pickedId.set(null);
    if (this.requestedId()) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { batch: null },
        queryParamsHandling: 'merge',
      });
    }
  }
}
