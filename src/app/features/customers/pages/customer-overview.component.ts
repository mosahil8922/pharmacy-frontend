import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { StatCard } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { formatCount, formatDisplayDate, formatInr } from '../customer.logic';
import { CustomerService } from '../customer.service';

@Component({
  selector: 'app-customer-overview',
  imports: [RouterLink, StatCard, SectionCard, StatusBadge],
  templateUrl: './customer-overview.component.html',
  host: { class: 'customers-page' },
})
export class CustomerOverview {
  protected readonly customers = inject(CustomerService);
  protected readonly formatCount = formatCount;
  protected readonly formatInr = formatInr;
  protected readonly formatDate = formatDisplayDate;

  protected readonly stats = computed(() => {
    const overview = this.customers.overview();
    return [
      {
        id: 'total',
        label: 'Total Customers',
        value: formatCount(overview.total),
        hint: 'In the register',
        icon: 'users',
        tone: 'neutral' as const,
      },
      {
        id: 'active',
        label: 'Active Customers',
        value: formatCount(overview.active),
        hint: 'Available for new sales',
        icon: 'users',
        tone: 'success' as const,
      },
      {
        id: 'inactive',
        label: 'Inactive Customers',
        value: formatCount(overview.inactive),
        hint: 'Kept, not for new sales',
        icon: 'package-x',
        tone: 'danger' as const,
      },
      {
        id: 'new',
        label: 'New Customers',
        value: formatCount(overview.newCount),
        hint: 'Added in the last 30 days',
        icon: 'sparkles',
        tone: 'accent' as const,
      },
    ];
  });
}
