import { Injectable, computed, inject, signal } from '@angular/core';

import { customers } from './data/customer.mock-data';
import { CustomerPurchaseService } from './customer-purchase.service';
import {
  CustomerDraft,
  CustomerErrors,
  CustomerView,
  buildCustomerViews,
  canSelectForSale,
  hasErrors,
  isNewCustomer,
  nextRecordId,
  customerFromDraft,
  statusTone,
  toIsoDate,
  validateCustomer,
} from './customer.logic';
import { Customer } from './models/customer.model';
import { CustomerStatus } from './models/customer-status.model';
import { StatusTone } from '../../shared/models/status-tone';
import { ToastService } from '../../shared/services/toast.service';

export interface CustomerOverview {
  total: number;
  active: number;
  inactive: number;
  newCount: number;
  recentAdded: readonly CustomerView[];
  topBySpend: readonly CustomerView[];
}

export type CustomerSaveResult =
  | { ok: true; customer: Customer }
  | { ok: false; errors: CustomerErrors };

export type CustomerActionResult = { ok: true; name: string } | { ok: false; message: string };

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly purchases = inject(CustomerPurchaseService);
  private readonly toasts = inject(ToastService);

  // shortcut: in-memory signal, replace with HttpClient when the customer API exists.
  private readonly rows = signal<Customer[]>(structuredClone(customers) as Customer[]);

  readonly records = this.rows.asReadonly();

  readonly views = computed(() => buildCustomerViews(this.rows(), this.purchases.records()));

  readonly overview = computed((): CustomerOverview => {
    const views = this.views();
    const today = toIsoDate(new Date());
    const total = views.length;
    const active = views.filter((customer) => customer.status === 'Active').length;
    return {
      total,
      active,
      inactive: total - active,
      newCount: views.filter((customer) => isNewCustomer(customer.registeredAt, today)).length,
      recentAdded: [...views]
        .sort(
          (a, b) => b.registeredAt.localeCompare(a.registeredAt) || a.name.localeCompare(b.name, 'en'),
        )
        .slice(0, 5),
      topBySpend: [...views]
        .filter((customer) => customer.totalSpent > 0)
        .sort((a, b) => b.totalSpent - a.totalSpent || a.name.localeCompare(b.name, 'en'))
        .slice(0, 5),
    };
  });

  selectableForSale(): readonly CustomerView[] {
    return this.views().filter((customer) => canSelectForSale(customer));
  }

  save(draft: CustomerDraft, id?: string): CustomerSaveResult {
    const errors = validateCustomer(draft, this.rows(), id);
    if (hasErrors(errors)) {
      return { ok: false, errors };
    }
    const existing = id ? (this.rows().find((row) => row.id === id) ?? null) : null;
    if (id && !existing) {
      return { ok: false, errors: { name: 'This customer is no longer in the register.' } };
    }
    const customer = customerFromDraft(
      draft,
      existing,
      toIsoDate(new Date()),
      id ??
        nextRecordId(
          'cus',
          this.rows().map((row) => row.id),
        ),
    );
    this.rows.update((current) =>
      existing
        ? current.map((row) => (row.id === customer.id ? customer : row))
        : [customer, ...current],
    );
    this.toasts.success(`Saved ${customer.name}.`);
    return { ok: true, customer };
  }

  setStatus(id: string, status: CustomerStatus): CustomerActionResult {
    const existing = this.rows().find((row) => row.id === id);
    if (!existing) {
      return { ok: false, message: 'This customer is no longer in the register.' };
    }
    if (existing.status !== status) {
      const today = toIsoDate(new Date());
      this.rows.update((current) =>
        current.map((row) => (row.id === id ? { ...row, status, updatedAt: today } : row)),
      );
    }
    const verb = status === 'Active' ? 'Activated' : 'Deactivated';
    this.toasts.success(`${verb} ${existing.name}.`);
    return { ok: true, name: existing.name };
  }

  remove(id: string): CustomerActionResult {
    const existing = this.rows().find((row) => row.id === id);
    if (!existing) {
      return { ok: false, message: 'This customer is no longer in the register.' };
    }
    if (this.purchases.hasHistory(id)) {
      return {
        ok: false,
        message: `${existing.name} has purchase history and cannot be deleted.`,
      };
    }
    this.rows.update((current) => current.filter((row) => row.id !== id));
    this.toasts.success(`Removed ${existing.name}.`);
    return { ok: true, name: existing.name };
  }

  toneFor(status: CustomerStatus): StatusTone {
    return statusTone(status);
  }
}
