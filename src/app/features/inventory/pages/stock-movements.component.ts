import { Component, computed, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import {
  INVENTORY_PAGE_SIZE,
  formatCount,
  formatDisplayDate,
  formValue,
  paginate,
} from '../inventory.logic';
import { MOVEMENT_TYPES, MovementType } from '../models/stock-movement.model';
import { InventoryService } from '../inventory.service';

@Component({
  selector: 'app-stock-movements',
  imports: [LucideDynamicIcon, SectionCard, StatusBadge, SelectMenu],
  templateUrl: './stock-movements.component.html',
  host: { class: 'inventory-page' },
})
export class StockMovements {
  protected readonly inventory = inject(InventoryService);
  protected readonly types = MOVEMENT_TYPES;
  protected readonly formValue = formValue;
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;

  protected readonly query = signal('');
  protected readonly medicineId = signal('all');
  protected readonly type = signal<'all' | MovementType>('all');
  protected readonly page = signal(1);

  protected readonly medicineOptions = computed(() =>
    [...this.inventory.medicineViews()].sort((a, b) => a.name.localeCompare(b.name, 'en')),
  );

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const medicineId = this.medicineId();
    const type = this.type();
    return this.inventory.movementViews().filter((row) => {
      const haystack =
        `${row.medicineName} ${row.batchNumber} ${row.referenceNumber}`.toLowerCase();
      return (
        (medicineId === 'all' || row.medicineId === medicineId) &&
        (type === 'all' || row.type === type) &&
        (query.length === 0 || haystack.includes(query))
      );
    });
  });

  protected readonly pager = computed(() =>
    paginate(this.filtered(), this.page(), INVENTORY_PAGE_SIZE),
  );

  protected setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected setMedicine(value: string): void {
    this.medicineId.set(value);
    this.page.set(1);
  }

  protected setType(value: string): void {
    if (value === 'all' || (MOVEMENT_TYPES as readonly string[]).includes(value)) {
      this.type.set(value as 'all' | MovementType);
      this.page.set(1);
    }
  }

  protected previousPage(): void {
    this.page.set(Math.max(1, this.pager().current - 1));
  }

  protected nextPage(): void {
    this.page.set(Math.min(this.pager().pageCount, this.pager().current + 1));
  }

  protected quantityCell(value: number): string {
    return value === 0 ? '—' : formatCount(value);
  }
}
