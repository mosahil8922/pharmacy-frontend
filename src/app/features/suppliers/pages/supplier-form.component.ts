import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import {
  INDIAN_STATES,
  SupplierDraft,
  SupplierErrors,
  blankSupplierDraft,
  draftFromSupplier,
  formValue,
  hasErrors,
} from '../supplier.logic';
import { SupplierService } from '../supplier.service';
import { ToastService } from '../../../shared/services/toast.service';
import { SUPPLIER_STATUSES } from '../models/supplier-status.model';
import { SUPPLIER_TYPES } from '../models/supplier-type.model';

@Component({
  selector: 'app-supplier-form',
  imports: [RouterLink, SectionCard, SelectMenu],
  templateUrl: './supplier-form.component.html',
  host: { class: 'suppliers-page' },
})
export class SupplierForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly suppliers = inject(SupplierService);
  private readonly toasts = inject(ToastService);
  private loadedFor: string | null = null;

  protected readonly formValue = formValue;
  protected readonly types = SUPPLIER_TYPES;
  protected readonly statuses = SUPPLIER_STATUSES;
  protected readonly states = INDIAN_STATES;

  protected readonly supplierId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') },
  );
  protected readonly draft = signal<SupplierDraft>(blankSupplierDraft());
  protected readonly errors = signal<SupplierErrors>({});
  /** Recreate the form so native selects pick up the loaded draft. */
  protected readonly formKey = signal<string | null>(null);

  protected readonly missing = computed(() => {
    const id = this.supplierId();
    return !!id && !this.suppliers.records().some((supplier) => supplier.id === id);
  });

  protected readonly cancelLink = computed(() => {
    const id = this.supplierId();
    return id ? `/suppliers/${id}` : '/suppliers/list';
  });

  constructor() {
    effect(() => {
      const id = this.supplierId();
      const key = id ?? 'new';
      if (this.loadedFor === key) {
        return;
      }
      const supplier = id ? this.suppliers.records().find((row) => row.id === id) : null;
      if (id && !supplier) {
        this.formKey.set(null);
        this.loadedFor = key;
        return;
      }
      this.draft.set(supplier ? draftFromSupplier(supplier) : blankSupplierDraft());
      this.errors.set({});
      this.loadedFor = key;
      // A native select applies [value] when it is created, not when that value changes later.
      this.formKey.set(null);
      queueMicrotask(() => {
        if (this.loadedFor === key) {
          this.formKey.set(key);
        }
      });
    });
  }

  protected patch(key: keyof SupplierDraft, value: string): void {
    this.draft.update((current) => ({ ...current, [key]: value }) as SupplierDraft);
    this.errors.update((current) => ({ ...current, [key]: undefined }));
  }

  protected stateListed(state: string): boolean {
    return (this.states as readonly string[]).includes(state);
  }

  protected save(event: Event): void {
    event.preventDefault();
    const id = this.supplierId() ?? undefined;
    const result = this.suppliers.save(this.draft(), id);
    if (!result.ok) {
      this.errors.set(result.errors);
      if (hasErrors(result.errors)) {
        this.toasts.error('Fix the highlighted fields before saving.');
      }
      return;
    }
    void this.router.navigate(['/suppliers', result.supplier.id]);
  }
}
