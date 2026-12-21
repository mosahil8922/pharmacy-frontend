import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { MedicineDialog } from '../medicine-dialog.component';
import { MedicineCompanyService } from '../medicine-company.service';
import {
  MEDICINE_PAGE_SIZE,
  CompanyDraft,
  CompanyErrors,
  blankCompanyDraft,
  draftFromCompany,
  formValue,
  hasErrors,
  paginate,
  statusTone,
} from '../medicine.logic';
import { MedicineService } from '../medicine.service';
import { MedicineCompany } from '../models/medicine-company.model';
import { RECORD_STATUSES, RecordStatus } from '../models/record-status.model';

@Component({
  selector: 'app-medicine-companies',
  imports: [LucideDynamicIcon, SectionCard, StatusBadge, MedicineDialog, SelectMenu],
  templateUrl: './medicine-companies.component.html',
  host: { class: 'medicines-page' },
})
export class MedicineCompanies {
  private readonly companies = inject(MedicineCompanyService);
  private readonly medicines = inject(MedicineService);

  protected readonly formValue = formValue;
  protected readonly statuses = RECORD_STATUSES;
  protected readonly statusTone = statusTone;

  protected readonly query = signal('');
  protected readonly page = signal(1);
  protected readonly draft = signal<CompanyDraft>(blankCompanyDraft());
  protected readonly errors = signal<CompanyErrors>({});
  protected readonly editingId = signal<string | null>(null);
  protected readonly viewing = signal<MedicineCompany | null>(null);
  protected readonly confirming = signal<MedicineCompany | null>(null);
  protected readonly feedback = signal<string | null>(null);
  protected readonly banner = signal<string | null>(null);
  protected readonly menuId = signal<string | null>(null);
  protected readonly menuTop = signal(0);
  protected readonly menuLeft = signal(0);

  @HostListener('document:click')
  protected closeMenu(): void {
    this.menuId.set(null);
  }

  @HostListener('document:keydown.escape')
  protected closeMenuOnEscape(): void {
    this.menuId.set(null);
  }

  private readonly medicineCounts = computed(() => {
    const counts = new Map<string, number>();
    for (const medicine of this.medicines.views()) {
      counts.set(medicine.companyId, (counts.get(medicine.companyId) ?? 0) + 1);
    }
    return counts;
  });

  protected readonly rows = computed(() => {
    const counts = this.medicineCounts();
    const query = this.query().trim().toLowerCase();
    return this.companies
      .records()
      .map((company) => ({ ...company, medicineCount: counts.get(company.id) ?? 0 }))
      .filter((company) => {
        const haystack = `${company.name} ${company.code} ${company.contactPerson}`.toLowerCase();
        return query.length === 0 || haystack.includes(query);
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'en'));
  });

  protected readonly pager = computed(() => paginate(this.rows(), this.page(), MEDICINE_PAGE_SIZE));

  protected readonly viewingCount = computed(() => {
    const company = this.viewing();
    return company ? (this.medicineCounts().get(company.id) ?? 0) : 0;
  });

  protected setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected previousPage(): void {
    this.page.set(Math.max(1, this.pager().current - 1));
  }

  protected nextPage(): void {
    this.page.set(Math.min(this.pager().pageCount, this.pager().current + 1));
  }

  protected toggleMenu(id: string, event: MouseEvent): void {
    event.stopPropagation();
    if (this.menuId() === id) {
      this.menuId.set(null);
      return;
    }
    const button = event.currentTarget;
    if (!(button instanceof HTMLElement)) {
      return;
    }
    const rect = button.getBoundingClientRect();
    const menuWidth = 168;
    const menuHeight = 132;
    const top =
      rect.bottom + 4 + menuHeight > window.innerHeight
        ? Math.max(8, rect.top - menuHeight - 4)
        : rect.bottom + 4;
    this.menuTop.set(top);
    this.menuLeft.set(
      Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
    );
    this.menuId.set(id);
  }

  protected viewCompany(company: MedicineCompany): void {
    this.menuId.set(null);
    this.viewing.set(company);
  }

  protected editCompany(company: MedicineCompany): void {
    this.menuId.set(null);
    this.openEdit(company);
  }

  protected askStatus(company: MedicineCompany): void {
    this.menuId.set(null);
    this.confirming.set(company);
  }

  protected openCreate(): void {
    this.draft.set(blankCompanyDraft());
    this.errors.set({});
    this.banner.set(null);
    this.editingId.set('new');
  }

  protected openEdit(company: MedicineCompany): void {
    this.draft.set(draftFromCompany(company));
    this.errors.set({});
    this.banner.set(null);
    this.editingId.set(company.id);
  }

  protected closeEditor(): void {
    this.editingId.set(null);
  }

  protected patch(key: keyof CompanyDraft, value: string): void {
    this.draft.update((current) => ({ ...current, [key]: value }) as CompanyDraft);
    this.errors.update((current) => ({ ...current, [key]: undefined }));
    this.banner.set(null);
  }

  protected save(event: Event): void {
    event.preventDefault();
    const editingId = this.editingId();
    const result = this.companies.save(
      this.draft(),
      editingId === 'new' ? undefined : (editingId ?? undefined),
    );
    if (!result.ok) {
      this.errors.set(result.errors);
      this.banner.set(
        hasErrors(result.errors) ? 'Fix the highlighted fields before saving.' : null,
      );
      return;
    }
    this.editingId.set(null);
    this.feedback.set(`Saved ${result.company.name}.`);
  }

  protected confirmStatus(): void {
    const company = this.confirming();
    if (!company) {
      return;
    }
    const next: RecordStatus = company.status === 'Active' ? 'Inactive' : 'Active';
    const saved = this.companies.setStatus(company.id, next);
    this.confirming.set(null);
    if (saved) {
      this.feedback.set(`${next === 'Active' ? 'Activated' : 'Deactivated'} ${saved.name}.`);
    }
  }
}
