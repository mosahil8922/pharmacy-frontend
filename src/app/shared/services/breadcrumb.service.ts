import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { CustomerService } from '../../features/customers/customer.service';
import { MedicineService } from '../../features/medicines/medicine.service';
import { SupplierService } from '../../features/suppliers/supplier.service';
import { buildBreadcrumbs } from '../components/breadcrumb/breadcrumb.logic';

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  private readonly router = inject(Router);
  private readonly customers = inject(CustomerService);
  private readonly medicines = inject(MedicineService);
  private readonly suppliers = inject(SupplierService);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  readonly items = computed(() =>
    buildBreadcrumbs(this.url(), (module, id) => this.recordName(module, id)),
  );

  private recordName(module: string, id: string): string | null {
    if (module === 'customers') {
      return this.customers.records().find((item) => item.id === id)?.name ?? null;
    }
    if (module === 'medicines') {
      return this.medicines.records().find((item) => item.id === id)?.name ?? null;
    }
    if (module === 'suppliers') {
      return this.suppliers.records().find((item) => item.id === id)?.name ?? null;
    }
    return null;
  }
}
