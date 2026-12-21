import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { StatCard } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { formatCount, formatDisplayDate } from '../medicine.logic';
import { MedicineService } from '../medicine.service';

@Component({
  selector: 'app-medicine-overview',
  imports: [RouterLink, StatCard, SectionCard, StatusBadge],
  templateUrl: './medicine-overview.component.html',
  host: { class: 'medicines-page' },
})
export class MedicineOverview {
  protected readonly medicines = inject(MedicineService);
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;

  protected readonly stats = computed(() => {
    const overview = this.medicines.overview();
    return [
      {
        id: 'total',
        label: 'Total Medicines',
        value: formatCount(overview.total),
        hint: 'In the catalogue',
        icon: 'pill',
        tone: 'neutral' as const,
      },
      {
        id: 'active',
        label: 'Active Medicines',
        value: formatCount(overview.active),
        hint: 'Available to sell',
        icon: 'package',
        tone: 'success' as const,
      },
      {
        id: 'inactive',
        label: 'Inactive Medicines',
        value: formatCount(overview.inactive),
        hint: 'Kept, not for sale',
        icon: 'package-x',
        tone: 'danger' as const,
      },
      {
        id: 'categories',
        label: 'Medicine Categories',
        value: formatCount(overview.categories),
        hint: 'Including inactive',
        icon: 'boxes',
        tone: 'accent' as const,
      },
      {
        id: 'companies',
        label: 'Medicine Companies',
        value: formatCount(overview.companies),
        hint: 'Manufacturers',
        icon: 'building-2',
        tone: 'accent' as const,
      },
      {
        id: 'prescription',
        label: 'Prescription Medicines',
        value: formatCount(overview.prescription),
        hint: 'Rx, Schedule H, and H1',
        icon: 'receipt',
        tone: 'warning' as const,
      },
    ];
  });
}
