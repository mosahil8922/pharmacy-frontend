import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { CustomerDialog } from '../customer-dialog.component';
import {
  CUSTOMER_PAGE_SIZE,
  CustomerView,
  formatCount,
  formatDisplayDate,
  formValue,
  paginate,
} from '../customer.logic';
import { CustomerService } from '../customer.service';
import { CUSTOMER_STATUSES, CustomerStatus } from '../models/customer-status.model';
import { ToastService } from '../../../shared/services/toast.service';

type SortKey =
  | 'id'
  | 'name'
  | 'phone'
  | 'email'
  | 'gender'
  | 'city'
  | 'purchaseCount'
  | 'lastPurchaseDate'
  | 'status';

interface SortColumn {
  key: SortKey;
  label: string;
  numeric?: boolean;
}

const STATUS_RANK: Record<CustomerStatus, number> = { Active: 0, Inactive: 1 };

@Component({
  selector: 'app-customer-list',
  imports: [RouterLink, LucideDynamicIcon, SectionCard, StatusBadge, CustomerDialog, SelectMenu],
  templateUrl: './customer-list.component.html',
  host: { class: 'customers-page' },
})
export class CustomerList {
  protected readonly customers = inject(CustomerService);
  private readonly toasts = inject(ToastService);
  protected readonly formValue = formValue;
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;
  protected readonly statuses = CUSTOMER_STATUSES;
  protected readonly columns: readonly SortColumn[] = [
    { key: 'id', label: 'Customer ID' },
    { key: 'name', label: 'Customer Name' },
    { key: 'phone', label: 'Phone Number' },
    { key: 'email', label: 'Email' },
    { key: 'gender', label: 'Gender' },
    { key: 'city', label: 'City' },
    { key: 'purchaseCount', label: 'Total Purchases', numeric: true },
    { key: 'lastPurchaseDate', label: 'Last Purchase Date' },
    { key: 'status', label: 'Status' },
  ];

  protected readonly query = signal('');
  protected readonly status = signal<'all' | CustomerStatus>('all');
  protected readonly sortKey = signal<SortKey>('name');
  protected readonly sortDir = signal<'asc' | 'desc'>('asc');
  protected readonly page = signal(1);
  protected readonly pending = signal<CustomerView | null>(null);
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
    return this.customers
      .views()
      .filter((item) => {
        const haystack = `${item.id} ${item.name} ${item.phone} ${item.email} ${item.address.city}`.toLowerCase();
        return (
          (this.status() === 'all' || item.status === this.status()) &&
          (query.length === 0 || haystack.includes(query))
        );
      })
      .sort((a, b) => direction * compareCustomer(a, b, this.sortKey()));
  });

  protected readonly pager = computed(() =>
    paginate(this.filtered(), this.page(), CUSTOMER_PAGE_SIZE),
  );

  protected readonly confirmTitle = computed(() => {
    const pending = this.pending();
    if (!pending) {
      return '';
    }
    return pending.status === 'Active' ? 'Deactivate customer' : 'Activate customer';
  });

  protected setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected setStatus(value: string): void {
    if (value === 'all' || (CUSTOMER_STATUSES as readonly string[]).includes(value)) {
      this.status.set(value as 'all' | CustomerStatus);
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

  protected askStatus(customer: CustomerView): void {
    this.menuId.set(null);
    this.pending.set(customer);
  }

  protected closePending(): void {
    this.pending.set(null);
  }

  protected confirmPending(): void {
    const pending = this.pending();
    if (!pending) {
      return;
    }
    const result = this.customers.setStatus(
      pending.id,
      pending.status === 'Active' ? 'Inactive' : 'Active',
    );
    this.pending.set(null);
    if (!result.ok) {
      this.toasts.error(result.message);
    }
  }
}

function compareCustomer(a: CustomerView, b: CustomerView, key: SortKey): number {
  const byName = a.name.localeCompare(b.name, 'en');
  switch (key) {
    case 'id':
      return a.id.localeCompare(b.id, 'en') || byName;
    case 'name':
      return byName;
    case 'phone':
      return a.phone.localeCompare(b.phone, 'en') || byName;
    case 'email':
      return a.email.localeCompare(b.email, 'en') || byName;
    case 'gender':
      return a.gender.localeCompare(b.gender, 'en') || byName;
    case 'city':
      return a.address.city.localeCompare(b.address.city, 'en') || byName;
    case 'purchaseCount':
      return a.purchaseCount - b.purchaseCount || byName;
    case 'lastPurchaseDate':
      return (a.lastPurchaseDate ?? '').localeCompare(b.lastPurchaseDate ?? '') || byName;
    case 'status':
      return STATUS_RANK[a.status] - STATUS_RANK[b.status] || byName;
  }
}
