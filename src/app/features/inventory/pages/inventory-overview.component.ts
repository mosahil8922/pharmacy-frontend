import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { StatCard } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { InventoryService } from '../inventory.service';
import { formatCount, formatDisplayDate, formatInr } from '../inventory.logic';

@Component({
  selector: 'app-inventory-overview',
  imports: [RouterLink, StatCard, SectionCard, StatusBadge],
  templateUrl: './inventory-overview.component.html',
  host: { class: 'inventory-page' },
})
export class InventoryOverview {
  protected readonly inventory = inject(InventoryService);
  protected readonly formatCount = formatCount;
  protected readonly formatInr = formatInr;
  protected readonly formatDate = formatDisplayDate;

  protected readonly stats = computed(() => {
    const overview = this.inventory.overview();
    return [
      {
        id: 'medicines',
        label: 'Total Medicines',
        value: formatCount(overview.totalMedicines),
        hint: 'In this register',
        icon: 'pill',
        tone: 'neutral' as const,
      },
      {
        id: 'stock',
        label: 'Total Stock Quantity',
        value: formatCount(overview.totalStock),
        hint: 'Sellable units',
        icon: 'boxes',
        tone: 'success' as const,
      },
      {
        id: 'low',
        label: 'Low Stock Items',
        value: formatCount(overview.lowStock),
        hint: 'Below minimum',
        icon: 'triangle-alert',
        tone: 'warning' as const,
      },
      {
        id: 'out',
        label: 'Out of Stock Items',
        value: formatCount(overview.outOfStock),
        hint: 'Nothing sellable',
        icon: 'package-x',
        tone: 'danger' as const,
      },
      {
        id: 'near',
        label: 'Near Expiry Batches',
        value: formatCount(overview.nearExpiry),
        hint: 'Inside 90 days',
        icon: 'calendar-clock',
        tone: 'warning' as const,
      },
      {
        id: 'expired',
        label: 'Expired Batches',
        value: formatCount(overview.expired),
        hint: 'Still on hand',
        icon: 'calendar-x',
        tone: 'danger' as const,
      },
      {
        id: 'value',
        label: 'Total Inventory Value',
        value: formatInr(overview.inventoryValue),
        hint: 'Sellable stock at cost',
        icon: 'indian-rupee',
        tone: 'accent' as const,
      },
    ];
  });
}
