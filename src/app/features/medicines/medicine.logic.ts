import { StatusTone } from '../../shared/models/status-tone';
import { DOSAGE_FORMS, DosageForm } from './models/dosage-form.model';
import { MedicineCategory } from './models/medicine-category.model';
import { MedicineCompany } from './models/medicine-company.model';
import { MEDICINE_UNITS, MedicineUnit } from './models/medicine-unit.model';
import { Medicine, MedicineInventorySnapshot, MedicineSaleRank } from './models/medicine.model';
import { PRESCRIPTION_TYPES, PrescriptionType } from './models/prescription-type.model';
import { RECORD_STATUSES, RecordStatus } from './models/record-status.model';

export const MEDICINE_PAGE_SIZE = 8;

const counts = new Intl.NumberFormat('en-IN');
const dates = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const CODE_PATTERN = /^[A-Za-z0-9-]{3,20}$/;
const BARCODE_PATTERN = /^\d{8,14}$/;
const PHONE_PATTERN = /^[6-9]\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IMAGE_PATTERN = /\.(png|jpe?g|webp)$/i;

export interface MedicineDraft {
  name: string;
  genericName: string;
  brandName: string;
  code: string;
  barcode: string;
  description: string;
  categoryId: string;
  companyId: string;
  dosageForm: DosageForm | '';
  strength: string;
  composition: string;
  unit: MedicineUnit | '';
  prescriptionType: PrescriptionType | '';
  storageInstructions: string;
  minimumStock: string;
  maximumStock: string;
  reorderLevel: string;
  imageName: string;
  notes: string;
  status: RecordStatus | '';
}

export type MedicineErrors = Partial<Record<keyof MedicineDraft, string>>;

export interface CategoryDraft {
  name: string;
  code: string;
  description: string;
  status: RecordStatus | '';
}

export type CategoryErrors = Partial<Record<keyof CategoryDraft, string>>;

export interface CompanyDraft {
  name: string;
  code: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  description: string;
  status: RecordStatus | '';
}

export type CompanyErrors = Partial<Record<keyof CompanyDraft, string>>;

export interface MedicineView extends Medicine {
  categoryName: string;
  companyName: string;
  tone: StatusTone;
  prescriptionTone: StatusTone;
  availableQuantity: number;
  batchCount: number;
  nextExpiryDate: string | null;
}

export interface Page<T> {
  rows: readonly T[];
  pageCount: number;
  current: number;
  label: string;
}

export function formatCount(value: number): string {
  return counts.format(value);
}

export function formatDisplayDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return dates.format(new Date(year, month - 1, day));
}

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formValue(event: Event): string {
  const target = event.target;
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  ) {
    return target.value;
  }
  return '';
}

export function blankMedicineDraft(): MedicineDraft {
  return {
    name: '',
    genericName: '',
    brandName: '',
    code: '',
    barcode: '',
    description: '',
    categoryId: '',
    companyId: '',
    dosageForm: '',
    strength: '',
    composition: '',
    unit: '',
    prescriptionType: '',
    storageInstructions: '',
    minimumStock: '',
    maximumStock: '',
    reorderLevel: '',
    imageName: '',
    notes: '',
    status: 'Active',
  };
}

export function draftFromMedicine(medicine: Medicine): MedicineDraft {
  return {
    name: medicine.name,
    genericName: medicine.genericName,
    brandName: medicine.brandName,
    code: medicine.code,
    barcode: medicine.barcode,
    description: medicine.description,
    categoryId: medicine.categoryId,
    companyId: medicine.companyId,
    dosageForm: medicine.dosageForm,
    strength: medicine.strength,
    composition: medicine.composition,
    unit: medicine.unit,
    prescriptionType: medicine.prescriptionType,
    storageInstructions: medicine.storageInstructions,
    minimumStock: String(medicine.minimumStock),
    maximumStock: String(medicine.maximumStock),
    reorderLevel: String(medicine.reorderLevel),
    imageName: medicine.imageName,
    notes: medicine.notes,
    status: medicine.status,
  };
}

export function blankCategoryDraft(): CategoryDraft {
  return { name: '', code: '', description: '', status: 'Active' };
}

export function draftFromCategory(category: MedicineCategory): CategoryDraft {
  return {
    name: category.name,
    code: category.code,
    description: category.description,
    status: category.status,
  };
}

export function blankCompanyDraft(): CompanyDraft {
  return {
    name: '',
    code: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    description: '',
    status: 'Active',
  };
}

export function draftFromCompany(company: MedicineCompany): CompanyDraft {
  return {
    name: company.name,
    code: company.code,
    contactPerson: company.contactPerson,
    phone: company.phone,
    email: company.email,
    address: company.address,
    description: company.description,
    status: company.status,
  };
}

export function statusTone(status: RecordStatus): StatusTone {
  return status === 'Active' ? 'success' : 'neutral';
}

export function prescriptionTone(type: PrescriptionType): StatusTone {
  switch (type) {
    case 'Schedule H1':
      return 'danger';
    case 'Schedule H':
      return 'warning';
    case 'Prescription':
      return 'accent';
    case 'Over the Counter':
      return 'success';
  }
}

export function isPrescription(type: PrescriptionType): boolean {
  return type !== 'Over the Counter';
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some((value) => typeof value === 'string' && value.length > 0);
}

export function nextRecordId(prefix: string, ids: readonly string[]): string {
  const peak = ids.reduce((max, id) => {
    const match = new RegExp(`^${prefix}-(\\d+)$`).exec(id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 1000);
  return `${prefix}-${peak + 1}`;
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  const end = Math.min(items.length, start + pageSize);
  return {
    rows: items.slice(start, start + pageSize),
    pageCount,
    current,
    label:
      items.length === 0
        ? '0 results'
        : `${formatCount(start + 1)}–${formatCount(end)} of ${formatCount(items.length)}`,
  };
}

export function buildMedicineViews(
  medicines: readonly Medicine[],
  categories: readonly MedicineCategory[],
  companies: readonly MedicineCompany[],
  snapshots: readonly MedicineInventorySnapshot[],
): MedicineView[] {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const companyNames = new Map(companies.map((company) => [company.id, company.name]));
  const stock = new Map(snapshots.map((snapshot) => [snapshot.medicineId, snapshot]));
  return medicines.map((medicine) => {
    const snapshot = stock.get(medicine.id);
    return {
      ...medicine,
      categoryName: categoryNames.get(medicine.categoryId) ?? 'Unknown category',
      companyName: companyNames.get(medicine.companyId) ?? 'Unknown company',
      tone: statusTone(medicine.status),
      prescriptionTone: prescriptionTone(medicine.prescriptionType),
      availableQuantity: snapshot?.availableQuantity ?? 0,
      batchCount: snapshot?.batchCount ?? 0,
      nextExpiryDate: snapshot?.nextExpiryDate ?? null,
    };
  });
}

export function validateMedicine(
  draft: MedicineDraft,
  medicines: readonly Medicine[],
  categories: readonly MedicineCategory[],
  companies: readonly MedicineCompany[],
  ignoreId?: string,
): MedicineErrors {
  const errors: MedicineErrors = {};
  const current = medicines.find((medicine) => medicine.id === ignoreId);
  requireText(errors, 'name', draft.name, 'Enter the medicine name.', 2, 120);
  requireText(errors, 'genericName', draft.genericName, 'Enter the generic name.', 2, 120);
  optionalText(errors, 'brandName', draft.brandName, 80);
  requireCode(errors, 'code', draft.code, 'Enter a medicine code.');
  if (!errors.code && taken(medicines, ignoreId, (medicine) => medicine.code, draft.code)) {
    errors.code = 'This medicine code is already used.';
  }
  const barcode = draft.barcode.trim();
  if (barcode && !BARCODE_PATTERN.test(barcode)) {
    errors.barcode = 'Enter 8 to 14 digits, or leave the barcode empty.';
  } else if (barcode && taken(medicines, ignoreId, (medicine) => medicine.barcode, barcode)) {
    errors.barcode = 'This barcode is already used.';
  }
  optionalText(errors, 'description', draft.description, 400);
  assignable(
    errors,
    'categoryId',
    draft.categoryId,
    categories,
    current?.categoryId,
    'Choose a category.',
    'Choose an active category.',
  );
  assignable(
    errors,
    'companyId',
    draft.companyId,
    companies,
    current?.companyId,
    'Choose a company.',
    'Choose an active company.',
  );
  if (!isDosageForm(draft.dosageForm)) {
    errors.dosageForm = 'Choose a dosage form.';
  }
  requireText(errors, 'strength', draft.strength, 'Enter the strength.', 1, 40);
  optionalText(errors, 'composition', draft.composition, 200);
  if (!isUnit(draft.unit)) {
    errors.unit = 'Choose a unit.';
  }
  if (!isPrescriptionType(draft.prescriptionType)) {
    errors.prescriptionType = 'Choose a prescription classification.';
  }
  optionalText(errors, 'storageInstructions', draft.storageInstructions, 200);
  const minimum = wholeNumber(draft.minimumStock);
  const maximum = wholeNumber(draft.maximumStock);
  const reorder = wholeNumber(draft.reorderLevel);
  if (minimum === null) {
    errors.minimumStock = 'Enter a whole number for the minimum stock level.';
  }
  if (maximum === null) {
    errors.maximumStock = 'Enter a whole number for the maximum stock level.';
  } else if (minimum !== null && maximum < minimum) {
    errors.maximumStock = 'Maximum stock cannot be below the minimum.';
  }
  if (reorder === null) {
    errors.reorderLevel = 'Enter a whole number for the reorder level.';
  } else if (minimum !== null && maximum !== null && (reorder < minimum || reorder > maximum)) {
    errors.reorderLevel = 'Reorder level must sit between the minimum and the maximum.';
  }
  if (draft.imageName.trim() && !IMAGE_PATTERN.test(draft.imageName.trim())) {
    errors.imageName = 'Use a PNG, JPEG, or WebP image.';
  }
  optionalText(errors, 'notes', draft.notes, 240);
  if (!isStatus(draft.status)) {
    errors.status = 'Choose a status.';
  }
  return errors;
}

export function medicineFromDraft(
  draft: MedicineDraft,
  base: Medicine | null,
  today: string,
  id: string,
): Medicine {
  return {
    id,
    name: draft.name.trim(),
    genericName: draft.genericName.trim(),
    brandName: draft.brandName.trim(),
    code: draft.code.trim().toUpperCase(),
    barcode: draft.barcode.trim(),
    description: draft.description.trim(),
    categoryId: draft.categoryId,
    companyId: draft.companyId,
    dosageForm: draft.dosageForm as DosageForm,
    strength: draft.strength.trim(),
    composition: draft.composition.trim(),
    unit: draft.unit as MedicineUnit,
    prescriptionType: draft.prescriptionType as PrescriptionType,
    storageInstructions: draft.storageInstructions.trim(),
    minimumStock: Number(draft.minimumStock),
    maximumStock: Number(draft.maximumStock),
    reorderLevel: Number(draft.reorderLevel),
    imageName: draft.imageName.trim(),
    notes: draft.notes.trim(),
    status: draft.status as RecordStatus,
    createdAt: base?.createdAt ?? today,
    updatedAt: today,
    hasHistory: base?.hasHistory ?? false,
  };
}

export function validateCategory(
  draft: CategoryDraft,
  categories: readonly MedicineCategory[],
  ignoreId?: string,
): CategoryErrors {
  const errors: CategoryErrors = {};
  requireText(errors, 'name', draft.name, 'Enter the category name.', 2, 80);
  requireCode(errors, 'code', draft.code, 'Enter a category code.');
  if (!errors.code && taken(categories, ignoreId, (category) => category.code, draft.code)) {
    errors.code = 'This category code is already used.';
  }
  optionalText(errors, 'description', draft.description, 240);
  if (!isStatus(draft.status)) {
    errors.status = 'Choose a status.';
  }
  return errors;
}

export function categoryFromDraft(draft: CategoryDraft, id: string): MedicineCategory {
  return {
    id,
    name: draft.name.trim(),
    code: draft.code.trim().toUpperCase(),
    description: draft.description.trim(),
    status: draft.status as RecordStatus,
  };
}

export function validateCompany(
  draft: CompanyDraft,
  companies: readonly MedicineCompany[],
  ignoreId?: string,
): CompanyErrors {
  const errors: CompanyErrors = {};
  requireText(errors, 'name', draft.name, 'Enter the company name.', 2, 80);
  requireCode(errors, 'code', draft.code, 'Enter a company code.');
  if (!errors.code && taken(companies, ignoreId, (company) => company.code, draft.code)) {
    errors.code = 'This company code is already used.';
  }
  optionalText(errors, 'contactPerson', draft.contactPerson, 60);
  const phone = draft.phone.replace(/\s/g, '');
  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone = 'Enter a 10-digit Indian mobile number, or leave it empty.';
  }
  if (draft.email.trim() && !EMAIL_PATTERN.test(draft.email.trim())) {
    errors.email = 'Enter a valid email, or leave it empty.';
  }
  optionalText(errors, 'address', draft.address, 160);
  optionalText(errors, 'description', draft.description, 240);
  if (!isStatus(draft.status)) {
    errors.status = 'Choose a status.';
  }
  return errors;
}

export function companyFromDraft(draft: CompanyDraft, id: string): MedicineCompany {
  return {
    id,
    name: draft.name.trim(),
    code: draft.code.trim().toUpperCase(),
    contactPerson: draft.contactPerson.trim(),
    phone: draft.phone.replace(/\s/g, ''),
    email: draft.email.trim(),
    address: draft.address.trim(),
    description: draft.description.trim(),
    status: draft.status as RecordStatus,
  };
}

export function topSold(
  views: readonly MedicineView[],
  ranks: readonly MedicineSaleRank[],
  limit: number,
): { medicine: MedicineView; unitsSold: number }[] {
  const byId = new Map(views.map((medicine) => [medicine.id, medicine]));
  return ranks
    .flatMap((rank) => {
      const medicine = byId.get(rank.medicineId);
      return medicine ? [{ medicine, unitsSold: rank.unitsSold }] : [];
    })
    .sort(
      (a, b) => b.unitsSold - a.unitsSold || a.medicine.name.localeCompare(b.medicine.name, 'en'),
    )
    .slice(0, limit);
}

function requireText(
  errors: Record<string, string>,
  key: string,
  value: string,
  message: string,
  min: number,
  max: number,
): void {
  const text = value.trim();
  if (text.length < min) {
    errors[key] = message;
  } else if (text.length > max) {
    errors[key] = `Use at most ${max} characters.`;
  }
}

function optionalText(
  errors: Record<string, string>,
  key: string,
  value: string,
  max: number,
): void {
  if (value.trim().length > max) {
    errors[key] = `Use at most ${max} characters.`;
  }
}

function requireCode(
  errors: Record<string, string>,
  key: string,
  value: string,
  message: string,
): void {
  const code = value.trim();
  if (!code) {
    errors[key] = message;
  } else if (!CODE_PATTERN.test(code)) {
    errors[key] = 'Use 3 to 20 letters, numbers, or hyphens.';
  }
}

function taken<T extends { id: string }>(
  rows: readonly T[],
  ignoreId: string | undefined,
  read: (row: T) => string,
  value: string,
): boolean {
  const needle = value.trim().toLowerCase();
  if (!needle) {
    return false;
  }
  return rows.some((row) => row.id !== ignoreId && read(row).trim().toLowerCase() === needle);
}

function assignable(
  errors: Record<string, string>,
  key: string,
  id: string,
  rows: readonly { id: string; status: RecordStatus }[],
  currentId: string | undefined,
  missing: string,
  inactive: string,
): void {
  const row = rows.find((item) => item.id === id);
  if (!row) {
    errors[key] = missing;
  } else if (row.status !== 'Active' && row.id !== currentId) {
    errors[key] = inactive;
  }
}

function wholeNumber(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) {
    return null;
  }
  const parsed = Number(value);
  return parsed <= 1_000_000 ? parsed : null;
}

function isDosageForm(value: string): value is DosageForm {
  return (DOSAGE_FORMS as readonly string[]).includes(value);
}

function isUnit(value: string): value is MedicineUnit {
  return (MEDICINE_UNITS as readonly string[]).includes(value);
}

function isPrescriptionType(value: string): value is PrescriptionType {
  return (PRESCRIPTION_TYPES as readonly string[]).includes(value);
}

function isStatus(value: string): value is RecordStatus {
  return (RECORD_STATUSES as readonly string[]).includes(value);
}
