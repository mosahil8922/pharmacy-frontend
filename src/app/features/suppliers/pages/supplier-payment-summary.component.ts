import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatCard } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { SupplierPaymentService } from '../supplier-payment.service';
import { SupplierPurchaseService } from '../supplier-purchase.service';
import {
  formatCount,
  formatDisplayDate,
  formatInr,
  formValue,
  inDateRange,
  isPaymentStatus,
  paymentTone,
} from '../supplier.logic';
import { SupplierService } from '../supplier.service';
import { PAYMENT_STATUSES, PaymentStatus } from '../models/payment-status.model';

@Component({
  selector: 'app-supplier-payment-summary',
  imports: [RouterLink, StatCard, SectionCard, StatusBadge, SelectMenu],
  templateUrl: './supplier-payment-summary.component.html',
  host: { class: 'suppliers-page' },
})
export class SupplierPaymentSummary {
  protected readonly suppliers = inject(SupplierService);
  private readonly purchases = inject(SupplierPurchaseService);
  private readonly payments = inject(SupplierPaymentService);
  protected readonly formatInr = formatInr;
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;
  protected readonly formValue = formValue;
  protected readonly paymentTone = paymentTone;
  protected readonly paymentStatuses = PAYMENT_STATUSES;

  protected readonly fromDate = signal('');
  protected readonly toDate = signal('');
  protected readonly paymentStatus = signal<'all' | PaymentStatus>('all');
  protected readonly supplierId = signal('all');

  protected readonly supplierOptions = this.suppliers.records;

  protected readonly filteredPurchases = computed(() =>
    this.purchases.records().filter((row) => {
      const view = this.suppliers.views().find((item) => item.id === row.supplierId);
      return (
        inDateRange(row.purchaseDate, this.fromDate(), this.toDate()) &&
        (this.supplierId() === 'all' || row.supplierId === this.supplierId()) &&
        (this.paymentStatus() === 'all' || row.paymentStatus === this.paymentStatus()) &&
        !!view
      );
    }),
  );

  protected readonly filteredPayments = computed(() =>
    this.payments.records().filter((row) => {
      return (
        inDateRange(row.paymentDate, this.fromDate(), this.toDate()) &&
        (this.supplierId() === 'all' || row.supplierId === this.supplierId()) &&
        (this.paymentStatus() === 'all' || row.status === this.paymentStatus())
      );
    }),
  );

  protected readonly totals = computed(() => {
    const purchases = this.filteredPurchases();
    const payments = this.filteredPayments();
    const totalPurchases = purchases.reduce((sum, row) => sum + row.totalAmount, 0);
    const totalPayments = payments.reduce((sum, row) => sum + row.amount, 0);
    const overdue = this.suppliers
      .overdue()
      .filter((row) => purchases.some((item) => item.id === row.id))
      .reduce((sum, row) => sum + row.outstandingAmount, 0);
    return {
      totalPurchases,
      totalPayments,
      outstanding: Math.max(0, totalPurchases - totalPayments),
      overdue,
    };
  });

  protected readonly stats = computed(() => {
    const totals = this.totals();
    return [
      {
        id: 'purchases',
        label: 'Total Purchases',
        value: formatInr(totals.totalPurchases),
        hint: 'Filtered invoices',
        icon: 'receipt',
        tone: 'accent' as const,
      },
      {
        id: 'payments',
        label: 'Total Payments',
        value: formatInr(totals.totalPayments),
        hint: 'Filtered receipts',
        icon: 'banknote',
        tone: 'success' as const,
      },
      {
        id: 'outstanding',
        label: 'Outstanding Balance',
        value: formatInr(totals.outstanding),
        hint: 'Purchases minus payments',
        icon: 'indian-rupee',
        tone: 'warning' as const,
      },
      {
        id: 'overdue',
        label: 'Overdue Payments',
        value: formatInr(totals.overdue),
        hint: 'Open invoices older than 30 days',
        icon: 'triangle-alert',
        tone: 'danger' as const,
      },
    ];
  });

  protected readonly overdueRows = computed(() => {
    const names = new Map(this.suppliers.records().map((row) => [row.id, row.name]));
    return this.suppliers
      .overdue()
      .filter((row) => this.filteredPurchases().some((item) => item.id === row.id))
      .map((row) => ({
        ...row,
        supplierName: names.get(row.supplierId) ?? 'Unknown supplier',
      }));
  });

  protected setFromDate(value: string): void {
    this.fromDate.set(value);
  }

  protected setToDate(value: string): void {
    this.toDate.set(value);
  }

  protected setPaymentStatus(value: string): void {
    if (value === 'all' || isPaymentStatus(value)) {
      this.paymentStatus.set(value as 'all' | PaymentStatus);
    }
  }

  protected setSupplier(value: string): void {
    this.supplierId.set(value);
  }

  protected supplierName(id: string): string {
    return this.suppliers.records().find((row) => row.id === id)?.name ?? 'Unknown supplier';
  }
}
