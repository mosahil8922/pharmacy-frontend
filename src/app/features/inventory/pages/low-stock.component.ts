import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { formatCount } from '../inventory.logic';
import { InventoryService } from '../inventory.service';

@Component({
  selector: 'app-low-stock',
  imports: [RouterLink, SectionCard, StatusBadge],
  templateUrl: './low-stock.component.html',
  host: { class: 'inventory-page' },
})
export class LowStock {
  protected readonly inventory = inject(InventoryService);
  protected readonly formatCount = formatCount;

  protected readonly rows = computed(() =>
    this.inventory
      .medicineViews()
      .filter((item) => item.available < item.minimumStock)
      .sort((a, b) => b.shortage - a.shortage || a.name.localeCompare(b.name, 'en')),
  );
}
