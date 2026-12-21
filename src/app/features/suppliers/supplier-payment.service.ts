import { Injectable, signal } from '@angular/core';

import { supplierPayments } from './data/supplier-payment.mock-data';
import { SupplierPaymentHistory } from './models/supplier-payment-history.model';

@Injectable({ providedIn: 'root' })
export class SupplierPaymentService {
  // shortcut: in-memory sample, replace with HttpClient when Payment Management exists.
  private readonly rows = signal<readonly SupplierPaymentHistory[]>(supplierPayments);

  readonly records = this.rows.asReadonly();

  forSupplier(supplierId: string): readonly SupplierPaymentHistory[] {
    return this.rows()
      .filter((row) => row.supplierId === supplierId)
      .slice()
      .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
  }
}
