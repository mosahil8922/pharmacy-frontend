import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideDynamicIcon } from '@lucide/angular';

import { SectionCard } from '../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../shared/directives/select-menu.directive';
import { StatCard } from '../../shared/components/stat-card/stat-card.component';
import { StatusBadge } from '../../shared/components/status-badge/status-badge.component';
import { DashboardSale } from './dashboard.model';
import { DashboardService } from './dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [LucideDynamicIcon, StatCard, SectionCard, StatusBadge, SelectMenu],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class Dashboard {
  private readonly dashboardService = inject(DashboardService);
  private readonly pageSize = 5;

  protected readonly overview = toSignal(this.dashboardService.getOverview());
  protected readonly query = signal('');
  protected readonly status = signal<'all' | 'Paid' | 'Credit'>('all');
  protected readonly page = signal(1);

  protected readonly filteredSales = computed(() => {
    const sales = this.overview()?.sales ?? [];
    const query = this.query().trim().toLowerCase();
    const status = this.status();

    return sales.filter((sale) => {
      const matchesStatus = status === 'all' || sale.status === status;
      const haystack = `${sale.invoiceNo} ${sale.customer}`.toLowerCase();
      return matchesStatus && (query.length === 0 || haystack.includes(query));
    });
  });

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filteredSales().length / this.pageSize)),
  );

  protected readonly currentPage = computed(() => Math.min(this.page(), this.pageCount()));

  protected readonly pagedSales = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredSales().slice(start, start + this.pageSize);
  });

  protected readonly pageLabel = computed(() => {
    const total = this.filteredSales().length;
    if (total === 0) {
      return '0 results';
    }
    const start = (this.currentPage() - 1) * this.pageSize + 1;
    const end = Math.min(total, this.currentPage() * this.pageSize);
    return `${start}–${end} of ${total}`;
  });

  protected setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected setStatus(value: string): void {
    if (value === 'Paid' || value === 'Credit' || value === 'all') {
      this.status.set(value);
      this.page.set(1);
    }
  }

  protected previousPage(): void {
    this.page.set(Math.max(1, this.currentPage() - 1));
  }

  protected nextPage(): void {
    this.page.set(Math.min(this.pageCount(), this.currentPage() + 1));
  }

  protected barPercent(amount: number): number {
    const peak = Math.max(...(this.overview()?.salesTrend.map((point) => point.amount) ?? [1]), 1);
    return Math.max(8, Math.round((amount / peak) * 100));
  }

  protected trackSale(_index: number, sale: DashboardSale): string {
    return sale.id;
  }
}
