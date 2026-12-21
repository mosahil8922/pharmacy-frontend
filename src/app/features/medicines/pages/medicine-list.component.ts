import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { SectionCard } from '../../../shared/components/section-card/section-card.component';
import { SelectMenu } from '../../../shared/directives/select-menu.directive';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge.component';
import { MedicineDialog } from '../medicine-dialog.component';
import { MedicineCategoryService } from '../medicine-category.service';
import { MedicineCompanyService } from '../medicine-company.service';
import { MEDICINE_PAGE_SIZE, MedicineView, formValue, paginate } from '../medicine.logic';
import { MedicineService } from '../medicine.service';
import { RECORD_STATUSES, RecordStatus } from '../models/record-status.model';

type SortKey =
  | 'name'
  | 'genericName'
  | 'brandName'
  | 'category'
  | 'company'
  | 'strength'
  | 'dosageForm'
  | 'unit'
  | 'barcode'
  | 'prescriptionType'
  | 'status';

interface SortColumn {
  key: SortKey;
  label: string;
}

const STATUS_RANK: Record<RecordStatus, number> = { Active: 0, Inactive: 1 };

@Component({
  selector: 'app-medicine-list',
  imports: [RouterLink, LucideDynamicIcon, SectionCard, StatusBadge, MedicineDialog, SelectMenu],
  templateUrl: './medicine-list.component.html',
  host: { class: 'medicines-page' },
})
export class MedicineList {
  private readonly categories = inject(MedicineCategoryService);
  private readonly companies = inject(MedicineCompanyService);
  protected readonly medicines = inject(MedicineService);
  protected readonly formValue = formValue;
  protected readonly statuses = RECORD_STATUSES;
  protected readonly columns: readonly SortColumn[] = [
    { key: 'name', label: 'Medicine Name' },
    { key: 'genericName', label: 'Generic Name' },
    { key: 'brandName', label: 'Brand Name' },
    { key: 'category', label: 'Category' },
    { key: 'company', label: 'Company / Manufacturer' },
    { key: 'strength', label: 'Strength' },
    { key: 'dosageForm', label: 'Dosage Form' },
    { key: 'unit', label: 'Unit' },
    { key: 'barcode', label: 'Barcode' },
    { key: 'prescriptionType', label: 'Prescription Type' },
    { key: 'status', label: 'Status' },
  ];

  protected readonly query = signal('');
  protected readonly categoryId = signal('all');
  protected readonly companyId = signal('all');
  protected readonly status = signal<'all' | RecordStatus>('all');
  protected readonly sortKey = signal<SortKey>('name');
  protected readonly sortDir = signal<'asc' | 'desc'>('asc');
  protected readonly page = signal(1);
  protected readonly pending = signal<{
    medicine: MedicineView;
    action: 'delete' | 'status';
  } | null>(null);
  protected readonly actionError = signal<string | null>(null);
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

  protected readonly categoryOptions = this.categories.records;
  protected readonly companyOptions = this.companies.records;

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const direction = this.sortDir() === 'asc' ? 1 : -1;
    return this.medicines
      .views()
      .filter((item) => {
        const haystack = `${item.name} ${item.genericName} ${item.brandName}`.toLowerCase();
        return (
          (this.categoryId() === 'all' || item.categoryId === this.categoryId()) &&
          (this.companyId() === 'all' || item.companyId === this.companyId()) &&
          (this.status() === 'all' || item.status === this.status()) &&
          (query.length === 0 || haystack.includes(query))
        );
      })
      .sort((a, b) => direction * compareMedicine(a, b, this.sortKey()));
  });

  protected readonly pager = computed(() =>
    paginate(this.filtered(), this.page(), MEDICINE_PAGE_SIZE),
  );

  protected readonly confirmTitle = computed(() => {
    const pending = this.pending();
    if (!pending) {
      return '';
    }
    if (pending.action === 'delete') {
      return 'Delete medicine';
    }
    return pending.medicine.status === 'Active' ? 'Deactivate medicine' : 'Activate medicine';
  });

  protected setQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected setCategory(value: string): void {
    this.categoryId.set(value);
    this.page.set(1);
  }

  protected setCompany(value: string): void {
    this.companyId.set(value);
    this.page.set(1);
  }

  protected setStatus(value: string): void {
    if (value === 'all' || (RECORD_STATUSES as readonly string[]).includes(value)) {
      this.status.set(value as 'all' | RecordStatus);
      this.page.set(1);
    }
  }

  protected sortBy(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
    this.page.set(1);
  }

  protected ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) {
      return 'none';
    }
    return this.sortDir() === 'asc' ? 'ascending' : 'descending';
  }

  protected previousPage(): void {
    this.page.set(Math.max(1, this.pager().current - 1));
  }

  protected nextPage(): void {
    this.page.set(Math.min(this.pager().pageCount, this.pager().current + 1));
  }

  protected toggleMenu(id: string, event: MouseEvent, hasHistory: boolean): void {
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
    const menuHeight = hasHistory ? 132 : 168;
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

  protected askStatus(medicine: MedicineView): void {
    this.menuId.set(null);
    this.actionError.set(null);
    this.pending.set({ medicine, action: 'status' });
  }

  protected askDelete(medicine: MedicineView): void {
    this.menuId.set(null);
    this.actionError.set(null);
    this.pending.set({ medicine, action: 'delete' });
  }

  protected closePending(): void {
    this.pending.set(null);
  }

  protected confirmPending(): void {
    const pending = this.pending();
    if (!pending) {
      return;
    }
    const result =
      pending.action === 'delete'
        ? this.medicines.remove(pending.medicine.id)
        : this.medicines.setStatus(
            pending.medicine.id,
            pending.medicine.status === 'Active' ? 'Inactive' : 'Active',
          );
    this.pending.set(null);
    if (!result.ok) {
      this.actionError.set(result.message);
    }
  }
}

function compareMedicine(a: MedicineView, b: MedicineView, key: SortKey): number {
  const byName = a.name.localeCompare(b.name, 'en');
  switch (key) {
    case 'name':
      return byName;
    case 'genericName':
      return a.genericName.localeCompare(b.genericName, 'en') || byName;
    case 'brandName':
      return a.brandName.localeCompare(b.brandName, 'en') || byName;
    case 'category':
      return a.categoryName.localeCompare(b.categoryName, 'en') || byName;
    case 'company':
      return a.companyName.localeCompare(b.companyName, 'en') || byName;
    case 'strength':
      return a.strength.localeCompare(b.strength, 'en') || byName;
    case 'dosageForm':
      return a.dosageForm.localeCompare(b.dosageForm, 'en') || byName;
    case 'unit':
      return a.unit.localeCompare(b.unit, 'en') || byName;
    case 'barcode':
      return a.barcode.localeCompare(b.barcode, 'en') || byName;
    case 'prescriptionType':
      return a.prescriptionType.localeCompare(b.prescriptionType, 'en') || byName;
    case 'status':
      return STATUS_RANK[a.status] - STATUS_RANK[b.status] || byName;
  }
}
