import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import {
  CustomerDraft,
  CustomerErrors,
  INDIAN_STATES,
  blankCustomerDraft,
  draftFromCustomer,
  formValue,
  hasErrors,
} from '../customer.logic';
import { CustomerService } from '../customer.service';
import { ToastService } from '../../../shared/services/toast.service';
import { CUSTOMER_GENDERS } from '../models/customer-gender.model';
import { CUSTOMER_STATUSES } from '../models/customer-status.model';
import { CUSTOMER_TYPES } from '../models/customer-type.model';

@Component({
  selector: 'app-customer-form',
  imports: [RouterLink, SectionCard, SelectMenu],
  templateUrl: './customer-form.component.html',
  host: { class: 'customers-page' },
})
export class CustomerForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly customers = inject(CustomerService);
  private readonly toasts = inject(ToastService);
  private loadedFor: string | null = null;

  protected readonly formValue = formValue;
  protected readonly types = CUSTOMER_TYPES;
  protected readonly statuses = CUSTOMER_STATUSES;
  protected readonly genders = CUSTOMER_GENDERS;
  protected readonly states = INDIAN_STATES;

  protected readonly customerId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') },
  );
  protected readonly draft = signal<CustomerDraft>(blankCustomerDraft());
  protected readonly errors = signal<CustomerErrors>({});
  /** Recreate the form so native selects pick up the loaded draft. */
  protected readonly formKey = signal<string | null>(null);

  protected readonly missing = computed(() => {
    const id = this.customerId();
    return !!id && !this.customers.records().some((customer) => customer.id === id);
  });

  protected readonly cancelLink = computed(() => {
    const id = this.customerId();
    return id ? `/customers/${id}` : '/customers/list';
  });

  constructor() {
    effect(() => {
      const id = this.customerId();
      const key = id ?? 'new';
      if (this.loadedFor === key) {
        return;
      }
      const customer = id ? this.customers.records().find((row) => row.id === id) : null;
      if (id && !customer) {
        this.formKey.set(null);
        this.loadedFor = key;
        return;
      }
      this.draft.set(customer ? draftFromCustomer(customer) : blankCustomerDraft());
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

  protected patch(key: keyof CustomerDraft, value: string): void {
    this.draft.update((current) => ({ ...current, [key]: value }) as CustomerDraft);
    this.errors.update((current) => ({ ...current, [key]: undefined }));
  }

  protected stateListed(state: string): boolean {
    return (this.states as readonly string[]).includes(state);
  }

  protected save(event: Event): void {
    event.preventDefault();
    const id = this.customerId() ?? undefined;
    const result = this.customers.save(this.draft(), id);
    if (!result.ok) {
      this.errors.set(result.errors);
      if (hasErrors(result.errors)) {
        this.toasts.error('Fix the highlighted fields before saving.');
      }
      return;
    }
    void this.router.navigate(['/customers', result.customer.id]);
  }
}
