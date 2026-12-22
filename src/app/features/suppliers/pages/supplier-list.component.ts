import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { SupplierDialog } from '../supplier-dialog.component';
import {
  SUPPLIER_PAGE_SIZE,
  SupplierView,
  formatInr,
  formValue,
  isPaymentStatus,
  paginate,
} from '../supplier.logic';
import { SupplierService } from '../supplier.service';
import { ToastService } from '../../../shared/services/toast.service';
import { PAYMENT_STATUSES, PaymentStatus } from '../models/payment-status.model';
import { SUPPLIER_STATUSES, SupplierStatus } from '../models/supplier-status.model';

type SortKey =
  | 'code'
  | 'name'
  | 'contactPerson'
  | 'phone'
  | 'email'
  | 'gstin'
  | 'totalPurchaseAmount'
  | 'outstandingAmount'
  | 'status';

interface SortColumn {
  key: SortKey;
  label: string;
  numeric?: boolean;
}

const STATUS_RANK: Record<SupplierStatus, number> = { Active: 0, Inactive: 1 };

@Component({
  selector: 'app-supplier-list',
  imports: [RouterLink, LucideDynamicIcon, SectionCard, StatusBadge, SupplierDialog, SelectMenu],
  templateUrl: './supplier-list.component.html',
  host: { class: 'suppliers-page' },
})
export class SupplierList {
  protected readonly suppliers = inject(SupplierService);
  private readonly toasts = inject(ToastService);
  protected readonly formValue = formValue;
  protected readonly formatInr = formatInr;
  protected readonly statuses = SUPPLIER_STATUSES;
  protected readonly paymentStatuses = PAYMENT_STATUSES;
  protected readonly columns: readonly SortColumn[] = [
    { key: 'code', label: 'Supplier Code' },
    { key: 'name', label: 'Supplier Name' },
    { key: 'contactPerson', label: 'Contact Person' },
    { key: 'phone', label: 'Phone Number' },
    { key: 'email', label: 'Email' },
    { key: 'gstin', label: 'GSTIN' },
    { key: 'totalPurchaseAmount', label: 'Total Purchases', numeric: true },
    { key: 'outstandingAmount', label: 'Outstanding Amount', numeric: true },
    { key: 'status', label: 'Status' },
  ];

  protected readonly query = signal('');
  protected readonly status = signal<'all' | SupplierStatus>('all');
  protected readonly paymentStatus = signal<'all' | PaymentStatus>('all');
  protected readonly sortKey = signal<SortKey>('name');
  protected readonly sortDir = signal<'asc' | 'desc'>('asc');
  protected readonly page = signal(1);
  protected readonly pending = signal<SupplierView | null>(null);
  protected readonly menuId = signal<string | null>(null);
  protected readonly menuTop = signal(0);
  protected readonly menuLeft = signal(0);

  @HostListener('document:click')
  protected closeMenu(): void {
    this.menuId.set(null);
  }

  @HostListener('document:keydown.escape')
  protected closeMenuOnEscape(): void {
    this.menuId.set(null);
  }

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const direction = this.sortDir() === 'asc' ? 1 : -1;
    return this.suppliers
      .views()
      .filter((item) => {
        const haystack = `${item.name} ${item.code} ${item.phone}`.toLowerCase();
        return (
          (this.status() === 'all' || item.status === this.status()) &&
          (this.paymentStatus() === 'all' || item.paymentStatus === this.paymentStatus()) &&
          (query.length === 0 || haystack.includes(query))
        );
      })
      .sort((a, b) => direction * compareSupplier(a, b, this.sortKey()));
  });

  protected readonly pager = computed(() =>
    paginate(this.filtered(), this.page(), SUPPLIER_PAGE_SIZE),
  );

  protected readonly confirmTitle = computed(() => {
    const pending = this.pending();
    if (!pending) {
      return '';
    }
    return pending.status === 'Active' ? 'Deactivate supplier' : 'Activate supplier';
  });

  protected setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected setStatus(value: string): void {
    if (value === 'all' || (SUPPLIER_STATUSES as readonly string[]).includes(value)) {
      this.status.set(value as 'all' | SupplierStatus);
      this.page.set(1);
    }
  }

  protected setPaymentStatus(value: string): void {
    if (value === 'all' || isPaymentStatus(value)) {
      this.paymentStatus.set(value as 'all' | PaymentStatus);
      this.page.set(1);
    }
  }

  protected sortBy(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
    this.page.set(1);
  }

  protected ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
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

  protected toggleMenu(id: string, event: MouseEvent): void {
    event.stopPropagation();
    if (this.menuId() === id) {
      this.menuId.set(null);
      return;
    }
    const button = event.currentTarget;
    if (!(button instanceof HTMLElement)) {
      return;
    }
    const rect = button.getBoundingClientRect();
    const menuWidth = 168;
    const menuHeight = 132;
    const top =
      rect.bottom + 4 + menuHeight > window.innerHeight
        ? Math.max(8, rect.top - menuHeight - 4)
        : rect.bottom + 4;
    this.menuTop.set(top);
    this.menuLeft.set(
      Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
    );
    this.menuId.set(id);
  }

  protected askStatus(supplier: SupplierView): void {
    this.menuId.set(null);
    this.pending.set(supplier);
  }

  protected closePending(): void {
    this.pending.set(null);
  }

  protected confirmPending(): void {
    const pending = this.pending();
    if (!pending) {
      return;
    }
    const result = this.suppliers.setStatus(
      pending.id,
      pending.status === 'Active' ? 'Inactive' : 'Active',
    );
    this.pending.set(null);
    if (!result.ok) {
      this.toasts.error(result.message);
    }
  }
}

function compareSupplier(a: SupplierView, b: SupplierView, key: SortKey): number {
  const byName = a.name.localeCompare(b.name, 'en');
  switch (key) {
    case 'code':
      return a.code.localeCompare(b.code, 'en') || byName;
    case 'name':
      return byName;
    case 'contactPerson':
      return a.contactPerson.localeCompare(b.contactPerson, 'en') || byName;
    case 'phone':
      return a.phone.localeCompare(b.phone, 'en') || byName;
    case 'email':
      return a.email.localeCompare(b.email, 'en') || byName;
    case 'gstin':
      return a.gstin.localeCompare(b.gstin, 'en') || byName;
    case 'totalPurchaseAmount':
      return a.totalPurchaseAmount - b.totalPurchaseAmount || byName;
    case 'outstandingAmount':
      return a.outstandingAmount - b.outstandingAmount || byName;
    case 'status':
      return STATUS_RANK[a.status] - STATUS_RANK[b.status] || byName;
  }
}
