import { Injectable, signal } from '@angular/core';

import { medicineCategories } from './data/category.mock-data';
import {
  CategoryDraft,
  CategoryErrors,
  categoryFromDraft,
  hasErrors,
  nextRecordId,
  validateCategory,
} from './medicine.logic';
import { MedicineCategory } from './models/medicine-category.model';
import { RecordStatus } from './models/record-status.model';

export type CategorySaveResult =
  { ok: true; category: MedicineCategory } | { ok: false; errors: CategoryErrors };

@Injectable({ providedIn: 'root' })
export class MedicineCategoryService {
  // shortcut: in-memory signal, replace with HttpClient when the category API exists.
  private readonly rows = signal<MedicineCategory[]>(
    structuredClone(medicineCategories) as MedicineCategory[],
  );

  readonly records = this.rows.asReadonly();

  save(draft: CategoryDraft, id?: string): CategorySaveResult {
    const errors = validateCategory(draft, this.rows(), id);
    if (hasErrors(errors)) {
      return { ok: false, errors };
    }
    const category = categoryFromDraft(
      draft,
      id ??
        nextRecordId(
          'cat',
          this.rows().map((row) => row.id),
        ),
    );
    this.rows.update((current) =>
      id ? current.map((row) => (row.id === id ? category : row)) : [category, ...current],
    );
    return { ok: true, category };
  }

  setStatus(id: string, status: RecordStatus): MedicineCategory | null {
    const existing = this.rows().find((row) => row.id === id);
    if (!existing || existing.status === status) {
      return existing ?? null;
    }
    const next = { ...existing, status };
    this.rows.update((current) => current.map((row) => (row.id === id ? next : row)));
    return next;
  }
}
