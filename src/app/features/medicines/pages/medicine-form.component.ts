import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { MedicineCategoryService } from '../medicine-category.service';
import { MedicineCompanyService } from '../medicine-company.service';
import {
  MedicineDraft,
  MedicineErrors,
  blankMedicineDraft,
  draftFromMedicine,
  formValue,
  hasErrors,
} from '../medicine.logic';
import { MedicineService } from '../medicine.service';
import { ToastService } from '../../../shared/services/toast.service';
import { DOSAGE_FORMS } from '../models/dosage-form.model';
import { MEDICINE_UNITS } from '../models/medicine-unit.model';
import { PRESCRIPTION_TYPES } from '../models/prescription-type.model';
import { RECORD_STATUSES } from '../models/record-status.model';

@Component({
  selector: 'app-medicine-form',
  imports: [RouterLink, SectionCard, SelectMenu],
  templateUrl: './medicine-form.component.html',
  host: { class: 'medicines-page' },
})
export class MedicineForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly categories = inject(MedicineCategoryService);
  private readonly companies = inject(MedicineCompanyService);
  private readonly medicines = inject(MedicineService);
  private readonly toasts = inject(ToastService);
  private readonly imageInput = viewChild<ElementRef<HTMLInputElement>>('imageInput');
  private loadedFor: string | null = null;

  protected readonly formValue = formValue;
  protected readonly dosageForms = DOSAGE_FORMS;
  protected readonly units = MEDICINE_UNITS;
  protected readonly prescriptionTypes = PRESCRIPTION_TYPES;
  protected readonly statuses = RECORD_STATUSES;

  protected readonly medicineId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') },
  );
  protected readonly draft = signal<MedicineDraft>(blankMedicineDraft());
  protected readonly errors = signal<MedicineErrors>({});
  /** Recreate the form so native selects pick up the loaded draft. */
  protected readonly formKey = signal<string | null>(null);

  protected readonly missing = computed(() => {
    const id = this.medicineId();
    return !!id && !this.medicines.records().some((medicine) => medicine.id === id);
  });

  protected readonly categoryOptions = computed(() => {
    const current = this.draft().categoryId;
    return this.categories
      .records()
      .filter((category) => category.status === 'Active' || category.id === current);
  });

  protected readonly companyOptions = computed(() => {
    const current = this.draft().companyId;
    return this.companies
      .records()
      .filter((company) => company.status === 'Active' || company.id === current);
  });

  protected readonly cancelLink = computed(() => {
    const id = this.medicineId();
    return id ? `/medicines/${id}` : '/medicines/list';
  });

  constructor() {
    effect(() => {
      const id = this.medicineId();
      const key = id ?? 'new';
      if (this.loadedFor === key) {
        return;
      }
      const medicine = id ? this.medicines.records().find((row) => row.id === id) : null;
      if (id && !medicine) {
        this.formKey.set(null);
        this.loadedFor = key;
        return;
      }
      this.draft.set(medicine ? draftFromMedicine(medicine) : blankMedicineDraft());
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

  protected patch(key: keyof MedicineDraft, value: string): void {
    this.draft.update((current) => ({ ...current, [key]: value }) as MedicineDraft);
    this.errors.update((current) => ({ ...current, [key]: undefined }));
  }

  protected setImage(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }
    const file = input.files?.[0];
    if (!file) {
      this.patch('imageName', '');
      return;
    }
    // shortcut: only the file name is kept, store the file when uploads exist.
    if (!/\.(png|jpe?g|webp)$/i.test(file.name)) {
      this.errors.update((current) => ({
        ...current,
        imageName: 'Use a PNG, JPEG, or WebP image.',
      }));
      input.value = '';
      return;
    }
    this.patch('imageName', file.name);
  }

  protected clearImage(): void {
    this.patch('imageName', '');
    const input = this.imageInput()?.nativeElement;
    if (input) {
      input.value = '';
    }
  }

  protected save(event: Event): void {
    event.preventDefault();
    const id = this.medicineId() ?? undefined;
    const result = this.medicines.save(this.draft(), id);
    if (!result.ok) {
      this.errors.set(result.errors);
      if (hasErrors(result.errors)) {
        this.toasts.error('Fix the highlighted fields before saving.');
      }
      return;
    }
    void this.router.navigate(['/medicines', result.medicine.id]);
  }
}
