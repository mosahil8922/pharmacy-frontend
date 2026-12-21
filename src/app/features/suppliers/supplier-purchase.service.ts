import { Injectable, signal } from '@angular/core';

import { supplierPurchases } from './data/supplier-purchase.mock-data';
import { SupplierPurchaseHistory } from './models/supplier-purchase-history.model';

@Injectable({ providedIn: 'root' })
export class SupplierPurchaseService {
  // shortcut: in-memory sample, replace with HttpClient when Purchase Management exists.
  private readonly rows = signal<readonly SupplierPurchaseHistory[]>(supplierPurchases);

  readonly records = this.rows.asReadonly();

  forSupplier(supplierId: string): readonly SupplierPurchaseHistory[] {
    return this.rows()
      .filter((row) => row.supplierId === supplierId)
      .slice()
      .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));
  }
}
