import { Injectable, computed, inject, signal } from '@angular/core';

import {
  medicineInventorySnapshots,
  medicineSaleRanks,
  medicines,
} from './data/medicine.mock-data';
import { MedicineCategoryService } from './medicine-category.service';
import { MedicineCompanyService } from './medicine-company.service';
import {
  MedicineDraft,
  MedicineErrors,
  MedicineView,
  buildMedicineViews,
  hasErrors,
  isPrescription,
  medicineFromDraft,
  nextRecordId,
  statusTone,
  toIsoDate,
  topSold,
  validateMedicine,
} from './medicine.logic';
import { Medicine, MedicineInventorySnapshot, MedicineSaleRank } from './models/medicine.model';
import { RecordStatus } from './models/record-status.model';
import { StatusTone } from '../../shared/models/status-tone';
import { ToastService } from '../../shared/services/toast.service';

export interface MedicineOverview {
  total: number;
  active: number;
  inactive: number;
  categories: number;
  companies: number;
  prescription: number;
  recentAdded: readonly MedicineView[];
  topSold: readonly { medicine: MedicineView; unitsSold: number }[];
}

export type MedicineSaveResult =
  { ok: true; medicine: Medicine } | { ok: false; errors: MedicineErrors };

export type MedicineActionResult = { ok: true; name: string } | { ok: false; message: string };

@Injectable({ providedIn: 'root' })
export class MedicineService {
  private readonly categories = inject(MedicineCategoryService);
  private readonly companies = inject(MedicineCompanyService);
  private readonly toasts = inject(ToastService);

  // shortcut: in-memory signal, replace with HttpClient when the medicine API exists.
  private readonly rows = signal<Medicine[]>(structuredClone(medicines) as Medicine[]);
  private readonly snapshots = signal<readonly MedicineInventorySnapshot[]>(
    medicineInventorySnapshots,
  );
  private readonly sales = signal<readonly MedicineSaleRank[]>(medicineSaleRanks);

  readonly records = this.rows.asReadonly();

  readonly views = computed(() =>
    buildMedicineViews(
      this.rows(),
      this.categories.records(),
      this.companies.records(),
      this.snapshots(),
    ),
  );

  readonly overview = computed((): MedicineOverview => {
    const views = this.views();
    const total = views.length;
    const active = views.filter((medicine) => medicine.status === 'Active').length;
    return {
      total,
      active,
      inactive: total - active,
      categories: this.categories.records().length,
      companies: this.companies.records().length,
      prescription: views.filter((medicine) => isPrescription(medicine.prescriptionType)).length,
      recentAdded: [...views]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.name.localeCompare(b.name))
        .slice(0, 5),
      topSold: topSold(views, this.sales(), 5),
    };
  });

  save(draft: MedicineDraft, id?: string): MedicineSaveResult {
    const errors = validateMedicine(
      draft,
      this.rows(),
      this.categories.records(),
      this.companies.records(),
      id,
    );
    if (hasErrors(errors)) {
      return { ok: false, errors };
    }
    const existing = id ? (this.rows().find((row) => row.id === id) ?? null) : null;
    if (id && !existing) {
      return { ok: false, errors: { name: 'This medicine is no longer in the register.' } };
    }
    const medicine = medicineFromDraft(
      draft,
      existing,
      toIsoDate(new Date()),
      id ??
        nextRecordId(
          'med',
          this.rows().map((row) => row.id),
        ),
    );
    this.rows.update((current) =>
      existing
        ? current.map((row) => (row.id === medicine.id ? medicine : row))
        : [medicine, ...current],
    );
    this.toasts.success(`Saved ${medicine.name}.`);
    return { ok: true, medicine };
  }

  setStatus(id: string, status: RecordStatus): MedicineActionResult {
    const existing = this.rows().find((row) => row.id === id);
    if (!existing) {
      return { ok: false, message: 'This medicine is no longer in the register.' };
    }
    if (existing.status !== status) {
      const today = toIsoDate(new Date());
      this.rows.update((current) =>
        current.map((row) => (row.id === id ? { ...row, status, updatedAt: today } : row)),
      );
    }
    const verb = status === 'Active' ? 'Activated' : 'Deactivated';
    this.toasts.success(`${verb} ${existing.name}.`);
    return { ok: true, name: existing.name };
  }

  remove(id: string): MedicineActionResult {
    const existing = this.rows().find((row) => row.id === id);
    if (!existing) {
      return { ok: false, message: 'This medicine is no longer in the register.' };
    }
    if (existing.hasHistory) {
      return {
        ok: false,
        message: `${existing.name} has transaction history. Deactivate it instead of deleting it.`,
      };
    }
    this.rows.update((current) => current.filter((row) => row.id !== id));
    this.toasts.success(`Deleted ${existing.name}.`);
    return { ok: true, name: existing.name };
  }

  toneFor(status: RecordStatus): StatusTone {
    return statusTone(status);
  }
}
