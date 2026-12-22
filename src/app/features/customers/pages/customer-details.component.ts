import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { map } from 'rxjs';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { CustomerDialog } from '../customer-dialog.component';
import { CustomerPurchaseService } from '../customer-purchase.service';
import {
  canSelectForSale,
  filterPurchases,
  formatCount,
  formatDisplayDate,
  formatInr,
  formatAddress,
  formValue,
  orderTone,
  paymentTone,
} from '../customer.logic';
import { CustomerService } from '../customer.service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-customer-details',
  imports: [RouterLink, LucideDynamicIcon, SectionCard, StatusBadge, CustomerDialog],
  templateUrl: './customer-details.component.html',
  host: { class: 'customers-page' },
})
export class CustomerDetails {
  private readonly route = inject(ActivatedRoute);
  protected readonly customers = inject(CustomerService);
  private readonly toasts = inject(ToastService);
  private readonly purchases = inject(CustomerPurchaseService);
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;
  protected readonly formatInr = formatInr;
  protected readonly formatAddress = formatAddress;
  protected readonly formValue = formValue;
  protected readonly paymentTone = paymentTone;
  protected readonly orderTone = orderTone;
  protected readonly canSelectForSale = canSelectForSale;

  private readonly customerId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') },
  );
  protected readonly pending = signal(false);
  protected readonly historyQuery = signal('');
  protected readonly fromDate = signal('');
  protected readonly toDate = signal('');

  protected readonly customer = computed(() => {
    const id = this.customerId();
    return this.customers.views().find((item) => item.id === id) ?? null;
  });

  protected readonly purchaseHistory = computed(() => {
    const id = this.customerId();
    if (!id) {
      return [];
    }
    return filterPurchases(
      this.purchases.forCustomer(id),
      this.historyQuery(),
      this.fromDate(),
      this.toDate(),
    );
  });

  protected readonly confirmTitle = computed(() => {
    const customer = this.customer();
    if (!customer || !this.pending()) {
      return '';
    }
    return customer.status === 'Active' ? 'Deactivate customer' : 'Activate customer';
  });

  protected setHistoryQuery(value: string): void {
    this.historyQuery.set(value);
  }

  protected setFromDate(value: string): void {
    this.fromDate.set(value);
  }

  protected setToDate(value: string): void {
    this.toDate.set(value);
  }

  protected askStatus(): void {
    this.pending.set(true);
  }

  protected closePending(): void {
    this.pending.set(false);
  }

  protected confirmPending(): void {
    const customer = this.customer();
    if (!customer) {
      return;
    }
    const result = this.customers.setStatus(
      customer.id,
      customer.status === 'Active' ? 'Inactive' : 'Active',
    );
    this.pending.set(false);
    if (!result.ok) {
      this.toasts.error(result.message);
    }
  }
}
