import { Injectable, signal } from '@angular/core';

import { customerPurchases } from './data/customer-purchase.mock-data';
import { CustomerPurchaseHistory } from './models/customer-purchase-history.model';

@Injectable({ providedIn: 'root' })
export class CustomerPurchaseService {
  // shortcut: in-memory sample, replace with HttpClient when POS & Sales Billing exists.
  private readonly rows = signal<readonly CustomerPurchaseHistory[]>(customerPurchases);

  readonly records = this.rows.asReadonly();

  forCustomer(customerId: string): readonly CustomerPurchaseHistory[] {
    return this.rows()
      .filter((row) => row.customerId === customerId)
      .slice()
      .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
  }

  hasHistory(customerId: string): boolean {
    return this.rows().some((row) => row.customerId === customerId);
  }
}
