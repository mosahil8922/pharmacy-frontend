import { Injectable, signal } from '@angular/core';

import { medicineCompanies } from './data/company.mock-data';
import {
  CompanyDraft,
  CompanyErrors,
  companyFromDraft,
  hasErrors,
  nextRecordId,
  validateCompany,
} from './medicine.logic';
import { MedicineCompany } from './models/medicine-company.model';
import { RecordStatus } from './models/record-status.model';

export type CompanySaveResult =
  { ok: true; company: MedicineCompany } | { ok: false; errors: CompanyErrors };

@Injectable({ providedIn: 'root' })
export class MedicineCompanyService {
  // shortcut: in-memory signal, replace with HttpClient when the company API exists.
  private readonly rows = signal<MedicineCompany[]>(
    structuredClone(medicineCompanies) as MedicineCompany[],
  );

  readonly records = this.rows.asReadonly();

  save(draft: CompanyDraft, id?: string): CompanySaveResult {
    const errors = validateCompany(draft, this.rows(), id);
    if (hasErrors(errors)) {
      return { ok: false, errors };
    }
    const company = companyFromDraft(
      draft,
      id ??
        nextRecordId(
          'co',
          this.rows().map((row) => row.id),
        ),
    );
    this.rows.update((current) =>
      id ? current.map((row) => (row.id === id ? company : row)) : [company, ...current],
    );
    return { ok: true, company };
  }

  setStatus(id: string, status: RecordStatus): MedicineCompany | null {
    const existing = this.rows().find((row) => row.id === id);
    if (!existing || existing.status === status) {
      return existing ?? null;
    }
    const next = { ...existing, status };
    this.rows.update((current) => current.map((row) => (row.id === id ? next : row)));
    return next;
  }
}
