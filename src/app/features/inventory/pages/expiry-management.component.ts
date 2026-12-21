import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import {
  BatchView,
  ExpiryBucket,
  formatCount,
  formatDisplayDate,
  formValue,
} from '../inventory.logic';
import { InventoryService } from '../inventory.service';

type ExpiryPeriod = 'all' | 'expired' | 'd30' | 'd60' | 'd90';

const SECTIONS: readonly {
  id: Exclude<ExpiryPeriod, 'all'>;
  title: string;
  subtitle: string;
  bucket: ExpiryBucket;
}[] = [
  {
    id: 'expired',
    title: 'Expired Medicines',
    subtitle: 'Past the expiry date and still on hand',
    bucket: 'expired',
  },
  {
    id: 'd30',
    title: 'Expiring Within 30 Days',
    subtitle: '0–30 days of shelf life left',
    bucket: 'd30',
  },
  {
    id: 'd60',
    title: 'Expiring Within 60 Days',
    subtitle: '31–60 days of shelf life left',
    bucket: 'd60',
  },
  {
    id: 'd90',
    title: 'Expiring Within 90 Days',
    subtitle: '61–90 days of shelf life left',
    bucket: 'd90',
  },
];

@Component({
  selector: 'app-expiry-management',
  imports: [RouterLink, LucideDynamicIcon, SectionCard, StatusBadge, SelectMenu],
  templateUrl: './expiry-management.component.html',
  host: { class: 'inventory-page' },
})
export class ExpiryManagement {
  protected readonly inventory = inject(InventoryService);
  protected readonly formValue = formValue;
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;

  protected readonly query = signal('');
  protected readonly period = signal<ExpiryPeriod>('all');

  protected readonly sections = computed(() => {
    const query = this.query().trim().toLowerCase();
    const period = this.period();
    return SECTIONS.filter((section) => period === 'all' || section.id === period).map(
      (section) => ({
        ...section,
        rows: this.inventory
          .batchViews()
          .filter((batch) => batch.bucket === section.bucket)
          .filter((batch) => {
            const haystack = `${batch.medicineName} ${batch.batchNumber}`.toLowerCase();
            return query.length === 0 || haystack.includes(query);
          })
          .sort((a, b) => a.daysLeft - b.daysLeft || a.medicineName.localeCompare(b.medicineName)),
      }),
    );
  });

  protected readonly hasRows = computed(() =>
    this.sections().some((section) => section.rows.length > 0),
  );

  protected setQuery(value: string): void {
    this.query.set(value);
  }

  protected setPeriod(value: string): void {
    if (
      value === 'all' ||
      value === 'expired' ||
      value === 'd30' ||
      value === 'd60' ||
      value === 'd90'
    ) {
      this.period.set(value);
    }
  }

  protected trackRow(_index: number, row: BatchView): string {
    return row.id;
  }
}
