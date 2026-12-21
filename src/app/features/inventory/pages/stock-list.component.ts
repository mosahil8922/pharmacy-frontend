import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { map } from 'rxjs';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { InventoryDialog } from '../inventory-dialog.component';
import {
  INVENTORY_PAGE_SIZE,
  MedicineStockView,
  formatCount,
  formatDisplayDate,
  formatInr,
  formValue,
  paginate,
} from '../inventory.logic';
import { STOCK_STATUSES, StockStatus } from '../models/inventory-item.model';
import { InventoryService } from '../inventory.service';

type StockSortKey =
  'name' | 'category' | 'company' | 'available' | 'unit' | 'minimum' | 'batches' | 'status';

const STATUS_RANK: Record<StockStatus, number> = {
  'In Stock': 0,
  'Low Stock': 1,
  'Out of Stock': 2,
};

@Component({
  selector: 'app-stock-list',
  imports: [RouterLink, LucideDynamicIcon, SectionCard, StatusBadge, InventoryDialog, SelectMenu],
  templateUrl: './stock-list.component.html',
  host: { class: 'inventory-page' },
})
export class StockList {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly inventory = inject(InventoryService);
  protected readonly statuses = STOCK_STATUSES;
  protected readonly formValue = formValue;
  protected readonly formatCount = formatCount;
  protected readonly formatInr = formatInr;
  protected readonly formatDate = formatDisplayDate;

  protected readonly query = signal('');
  protected readonly category = signal('all');
  protected readonly company = signal('all');
  protected readonly status = signal<'all' | StockStatus>('all');
  protected readonly sortKey = signal<StockSortKey>('name');
  protected readonly sortDir = signal<'asc' | 'desc'>('asc');
  protected readonly page = signal(1);
  private readonly pickedId = signal<string | null>(null);
  private readonly requestedId = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('medicine'))),
    { initialValue: this.route.snapshot.queryParamMap.get('medicine') },
  );

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const category = this.category();
    const company = this.company();
    const status = this.status();
    const direction = this.sortDir() === 'asc' ? 1 : -1;
    return this.inventory
      .medicineViews()
      .filter((item) => {
        const haystack = `${item.name} ${item.category} ${item.company}`.toLowerCase();
        return (
          (category === 'all' || item.category === category) &&
          (company === 'all' || item.company === company) &&
          (status === 'all' || item.status === status) &&
          (query.length === 0 || haystack.includes(query))
        );
      })
      .sort((a, b) => direction * compareStock(a, b, this.sortKey()));
  });

  protected readonly pager = computed(() =>
    paginate(this.filtered(), this.page(), INVENTORY_PAGE_SIZE),
  );

  protected readonly openMedicine = computed(() => {
    const id = this.pickedId() ?? this.requestedId();
    if (!id) {
      return null;
    }
    return this.inventory.medicineViews().find((item) => item.id === id) ?? null;
  });

  protected readonly openBatches = computed(() => {
    const medicine = this.openMedicine();
    if (!medicine) {
      return [];
    }
    return this.inventory
      .batchViews()
      .filter((batch) => batch.medicineId === medicine.id)
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  });

  protected setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected setCategory(value: string): void {
    this.category.set(value);
    this.page.set(1);
  }

  protected setCompany(value: string): void {
    this.company.set(value);
    this.page.set(1);
  }

  protected setStatus(value: string): void {
    if (value === 'all' || (STOCK_STATUSES as readonly string[]).includes(value)) {
      this.status.set(value as 'all' | StockStatus);
      this.page.set(1);
    }
  }

  protected sortBy(key: StockSortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
    this.page.set(1);
  }

  protected ariaSort(key: StockSortKey): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) {
      return 'none';
    }
    return this.sortDir() === 'asc' ? 'ascending' : 'descending';
  }

  protected previousPage(): void {
    this.page.set(Math.max(1, this.pager().current - 1));
  }

  protected nextPage(): void {
    this.page.set(Math.min(this.pager().pageCount, this.pager().current + 1));
  }

  protected openDetails(id: string): void {
    this.pickedId.set(id);
  }

  protected closeDetails(): void {
    this.pickedId.set(null);
    if (this.requestedId()) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { medicine: null },
        queryParamsHandling: 'merge',
      });
    }
  }
}

function compareStock(a: MedicineStockView, b: MedicineStockView, key: StockSortKey): number {
  switch (key) {
    case 'name':
      return a.name.localeCompare(b.name, 'en');
    case 'category':
      return a.category.localeCompare(b.category, 'en') || a.name.localeCompare(b.name, 'en');
    case 'company':
      return a.company.localeCompare(b.company, 'en') || a.name.localeCompare(b.name, 'en');
    case 'available':
      return a.available - b.available || a.name.localeCompare(b.name, 'en');
    case 'unit':
      return a.unit.localeCompare(b.unit, 'en') || a.name.localeCompare(b.name, 'en');
    case 'minimum':
      return a.minimumStock - b.minimumStock || a.name.localeCompare(b.name, 'en');
    case 'batches':
      return a.batchCount - b.batchCount || a.name.localeCompare(b.name, 'en');
    case 'status':
      return STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.name.localeCompare(b.name, 'en');
  }
}
