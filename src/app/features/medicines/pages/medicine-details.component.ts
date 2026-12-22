import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { map } from 'rxjs';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { MedicineDialog } from '../medicine-dialog.component';
import { formatCount, formatDisplayDate } from '../medicine.logic';
import { MedicineService } from '../medicine.service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-medicine-details',
  imports: [RouterLink, LucideDynamicIcon, SectionCard, StatusBadge, MedicineDialog],
  templateUrl: './medicine-details.component.html',
  host: { class: 'medicines-page' },
})
export class MedicineDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly medicines = inject(MedicineService);
  private readonly toasts = inject(ToastService);
  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDisplayDate;

  private readonly medicineId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') },
  );
  protected readonly pending = signal<'delete' | 'status' | null>(null);

  protected readonly medicine = computed(() => {
    const id = this.medicineId();
    return this.medicines.views().find((item) => item.id === id) ?? null;
  });

  protected readonly confirmTitle = computed(() => {
    const medicine = this.medicine();
    if (this.pending() === 'delete') {
      return 'Delete medicine';
    }
    if (!medicine || this.pending() !== 'status') {
      return '';
    }
    return medicine.status === 'Active' ? 'Deactivate medicine' : 'Activate medicine';
  });

  protected ask(action: 'delete' | 'status'): void {
    this.pending.set(action);
  }

  protected closePending(): void {
    this.pending.set(null);
  }

  protected confirmPending(): void {
    const medicine = this.medicine();
    const action = this.pending();
    if (!medicine || !action) {
      return;
    }
    if (action === 'delete') {
      const result = this.medicines.remove(medicine.id);
      this.pending.set(null);
      if (!result.ok) {
        this.toasts.error(result.message);
        return;
      }
      void this.router.navigate(['/medicines/list']);
      return;
    }
    const result = this.medicines.setStatus(
      medicine.id,
      medicine.status === 'Active' ? 'Inactive' : 'Active',
    );
    this.pending.set(null);
    if (!result.ok) {
      this.toasts.error(result.message);
    }
  }
}
