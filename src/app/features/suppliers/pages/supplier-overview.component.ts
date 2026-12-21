import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { StatCard } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { formatCount, formatDisplayDate, formatInr, paymentTone } from '../supplier.logic';
import { SupplierService } from '../supplier.service';

@Component({
  selector: 'app-supplier-overview',
  imports: [RouterLink, StatCard, SectionCard, StatusBadge],
  templateUrl: './supplier-overview.component.html',
  host: { class: 'suppliers-page' },
})
export class SupplierOverview {
  protected readonly suppliers = inject(SupplierService);
  protected readonly formatCount = formatCount;
  protected readonly formatInr = formatInr;
  protected readonly formatDate = formatDisplayDate;
  protected readonly paymentTone = paymentTone;

  protected readonly stats = computed(() => {
    const overview = this.suppliers.overview();
    return [
      {
        id: 'total',
        label: 'Total Suppliers',
        value: formatCount(overview.total),
        hint: 'In the register',
        icon: 'building-2',
        tone: 'neutral' as const,
      },
      {
        id: 'active',
        label: 'Active Suppliers',
        value: formatCount(overview.active),
        hint: 'Available for purchase',
        icon: 'users',
        tone: 'success' as const,
      },
      {
        id: 'inactive',
        label: 'Inactive Suppliers',
        value: formatCount(overview.inactive),
        hint: 'Kept, not for new orders',
        icon: 'package-x',
        tone: 'danger' as const,
      },
      {
        id: 'purchases',
        label: 'Total Purchase Amount',
        value: formatInr(overview.totalPurchaseAmount),
        hint: 'Sample invoices',
        icon: 'receipt',
        tone: 'accent' as const,
      },
      {
        id: 'paid',
        label: 'Total Paid Amount',
        value: formatInr(overview.totalPaidAmount),
        hint: 'Sample payments',
        icon: 'banknote',
        tone: 'success' as const,
      },
      {
        id: 'outstanding',
        label: 'Outstanding Amount',
        value: formatInr(overview.outstandingAmount),
        hint: 'Still unpaid',
        icon: 'indian-rupee',
        tone: 'warning' as const,
      },
    ];
  });
}
