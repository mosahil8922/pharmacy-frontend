import { Injectable, computed, inject, signal } from '@angular/core';

import { suppliers } from './data/supplier.mock-data';
import { SupplierPaymentService } from './supplier-payment.service';
import { SupplierPurchaseService } from './supplier-purchase.service';
import {
  SupplierDraft,
  SupplierErrors,
  SupplierTransaction,
  SupplierView,
  buildPurchaseSummary,
  buildSupplierViews,
  hasErrors,
  nextRecordId,
  overduePurchases,
  recentTransactions,
  statusTone,
  supplierFromDraft,
  toIsoDate,
  validateSupplier,
} from './supplier.logic';
import { Supplier } from './models/supplier.model';
import { SupplierPurchaseHistory } from './models/supplier-purchase-history.model';
import { SupplierPurchaseSummary } from './models/supplier-purchase-summary.model';
import { SupplierStatus } from './models/supplier-status.model';
import { StatusTone } from '../../shared/models/status-tone';
import { ToastService } from '../../shared/services/toast.service';

export interface SupplierOverview {
  total: number;
  active: number;
  inactive: number;
  totalPurchaseAmount: number;
  totalPaidAmount: number;
  outstandingAmount: number;
  recentAdded: readonly SupplierView[];
  topByPurchase: readonly SupplierView[];
  recentTransactions: readonly SupplierTransaction[];
  outstandingSuppliers: readonly SupplierView[];
}

export type SupplierSaveResult =
  | { ok: true; supplier: Supplier }
  | { ok: false; errors: SupplierErrors };

export type SupplierActionResult = { ok: true; name: string } | { ok: false; message: string };

@Injectable({ providedIn: 'root' })
export class SupplierService {
  private readonly purchases = inject(SupplierPurchaseService);
  private readonly payments = inject(SupplierPaymentService);
  private readonly toasts = inject(ToastService);

  // shortcut: in-memory signal, replace with HttpClient when the supplier API exists.
  private readonly rows = signal<Supplier[]>(structuredClone(suppliers) as Supplier[]);

  readonly records = this.rows.asReadonly();

  readonly views = computed(() =>
    buildSupplierViews(this.rows(), this.purchases.records(), this.payments.records()),
  );

  readonly overview = computed((): SupplierOverview => {
    const views = this.views();
    const total = views.length;
    const active = views.filter((supplier) => supplier.status === 'Active').length;
    return {
      total,
      active,
      inactive: total - active,
      totalPurchaseAmount: views.reduce((sum, supplier) => sum + supplier.totalPurchaseAmount, 0),
      totalPaidAmount: views.reduce((sum, supplier) => sum + supplier.totalPaidAmount, 0),
      outstandingAmount: views.reduce((sum, supplier) => sum + supplier.outstandingAmount, 0),
      recentAdded: [...views]
        .sort(
          (a, b) => b.registeredAt.localeCompare(a.registeredAt) || a.name.localeCompare(b.name, 'en'),
        )
        .slice(0, 5),
      topByPurchase: [...views]
        .sort(
          (a, b) =>
            b.totalPurchaseAmount - a.totalPurchaseAmount || a.name.localeCompare(b.name, 'en'),
        )
        .slice(0, 5),
      recentTransactions: recentTransactions(
        this.rows(),
        this.purchases.records(),
        this.payments.records(),
        6,
      ),
      outstandingSuppliers: views
        .filter((supplier) => supplier.outstandingAmount > 0)
        .sort(
          (a, b) =>
            b.outstandingAmount - a.outstandingAmount || a.name.localeCompare(b.name, 'en'),
        ),
    };
  });

  summaryFor(supplierId: string): SupplierPurchaseSummary {
    return buildPurchaseSummary(supplierId, this.purchases.records(), this.payments.records());
  }

  overdue(today = toIsoDate(new Date())): readonly SupplierPurchaseHistory[] {
    return overduePurchases(this.purchases.records(), today);
  }

  save(draft: SupplierDraft, id?: string): SupplierSaveResult {
    const errors = validateSupplier(draft, this.rows(), id);
    if (hasErrors(errors)) {
      return { ok: false, errors };
    }
    const existing = id ? (this.rows().find((row) => row.id === id) ?? null) : null;
    if (id && !existing) {
      return { ok: false, errors: { name: 'This supplier is no longer in the register.' } };
    }
    const supplier = supplierFromDraft(
      draft,
      existing,
      toIsoDate(new Date()),
      id ??
        nextRecordId(
          'sup',
          this.rows().map((row) => row.id),
        ),
    );
    this.rows.update((current) =>
      existing
        ? current.map((row) => (row.id === supplier.id ? supplier : row))
        : [supplier, ...current],
    );
    this.toasts.success(`Saved ${supplier.name}.`);
    return { ok: true, supplier };
  }

  setStatus(id: string, status: SupplierStatus): SupplierActionResult {
    const existing = this.rows().find((row) => row.id === id);
    if (!existing) {
      return { ok: false, message: 'This supplier is no longer in the register.' };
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

  toneFor(status: SupplierStatus): StatusTone {
    return statusTone(status);
  }
}
