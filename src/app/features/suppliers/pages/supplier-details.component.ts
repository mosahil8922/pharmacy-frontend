import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { SupplierDialog } from '../supplier-dialog.component';
import { SupplierPaymentService } from '../supplier-payment.service';
import { SupplierPurchaseService } from '../supplier-purchase.service';
import {
  formatCount,
  formatDisplayDate,
  formatInr,
  formatAddress,
  maskAccount,
  paymentTone,
} from '../supplier.logic';
import { SupplierService } from '../supplier.service';

@Component({
  selector: 'app-supplier-details',
  imports: [RouterLink, SectionCard, StatusBadge, SupplierDialog],
  templateUrl: './supplier-details.component.html',
  host: { class: 'suppliers-page' },
})
export class SupplierDetails {
  private readonly route = inject(ActivatedRoute);
  protected readonly suppliers = inject(SupplierService);
  private readonly purchases = inject(SupplierPurchaseService);
  private readonly payments = inject(SupplierPaymentService);
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;
  protected readonly formatInr = formatInr;
  protected readonly formatAddress = formatAddress;
  protected readonly maskAccount = maskAccount;
  protected readonly paymentTone = paymentTone;

  private readonly supplierId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') },
  );
  protected readonly pending = signal(false);
  protected readonly actionError = signal<string | null>(null);

  protected readonly supplier = computed(() => {
    const id = this.supplierId();
    return this.suppliers.views().find((item) => item.id === id) ?? null;
  });

  protected readonly summary = computed(() => {
    const id = this.supplierId();
    return id ? this.suppliers.summaryFor(id) : null;
  });

  protected readonly purchaseHistory = computed(() => {
    const id = this.supplierId();
    return id ? this.purchases.forSupplier(id) : [];
  });

  protected readonly paymentHistory = computed(() => {
    const id = this.supplierId();
    return id ? this.payments.forSupplier(id) : [];
  });

  protected readonly confirmTitle = computed(() => {
    const supplier = this.supplier();
    if (!supplier || !this.pending()) {
      return '';
    }
    return supplier.status === 'Active' ? 'Deactivate supplier' : 'Activate supplier';
  });

  protected askStatus(): void {
    this.actionError.set(null);
    this.pending.set(true);
  }

  protected closePending(): void {
    this.pending.set(false);
  }

  protected confirmPending(): void {
    const supplier = this.supplier();
    if (!supplier) {
      return;
    }
    const result = this.suppliers.setStatus(
      supplier.id,
      supplier.status === 'Active' ? 'Inactive' : 'Active',
    );
    this.pending.set(false);
    if (!result.ok) {
      this.actionError.set(result.message);
    }
  }
}
