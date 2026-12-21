import { StatusTone } from '../../shared/models/status-tone';
import { PAYMENT_STATUSES, PaymentStatus } from './models/payment-status.model';
import { Supplier } from './models/supplier.model';
import { SupplierAddress } from './models/supplier-address.model';
import { SupplierBankDetails } from './models/supplier-bank-details.model';
import { SupplierPaymentHistory } from './models/supplier-payment-history.model';
import { SupplierPurchaseHistory } from './models/supplier-purchase-history.model';
import { SupplierPurchaseSummary } from './models/supplier-purchase-summary.model';
import { SUPPLIER_STATUSES, SupplierStatus } from './models/supplier-status.model';
import { SUPPLIER_TYPES, SupplierType } from './models/supplier-type.model';

export const SUPPLIER_PAGE_SIZE = 8;
export const OVERDUE_DAYS = 30;

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
] as const;

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const counts = new Intl.NumberFormat('en-IN');
const dates = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const CODE_PATTERN = /^[A-Za-z0-9-]{3,20}$/;
const PHONE_PATTERN = /^[6-9]\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const PIN_PATTERN = /^[1-9][0-9]{5}$/;
const IFSC_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const ACCOUNT_PATTERN = /^\d{9,18}$/;
const WEBSITE_PATTERN = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/i;

export interface SupplierDraft {
  name: string;
  code: string;
  contactPerson: string;
  type: SupplierType | '';
  description: string;
  phone: string;
  alternatePhone: string;
  email: string;
  website: string;
  gstin: string;
  pan: string;
  drugLicenseNumber: string;
  registrationNumber: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  notes: string;
  status: SupplierStatus | '';
}

export type SupplierErrors = Partial<Record<keyof SupplierDraft, string>>;

export interface SupplierView extends Supplier {
  tone: StatusTone;
  invoiceCount: number;
  totalPurchaseAmount: number;
  totalPaidAmount: number;
  outstandingAmount: number;
  lastPurchaseDate: string | null;
  paymentStatus: PaymentStatus;
  paymentTone: StatusTone;
}

export interface SupplierTransaction {
  id: string;
  supplierId: string;
  supplierName: string;
  kind: 'Purchase' | 'Payment';
  reference: string;
  date: string;
  amount: number;
  status: PaymentStatus;
}

export interface Page<T> {
  rows: readonly T[];
  pageCount: number;
  current: number;
  label: string;
}

export function formatInr(amount: number): string {
  return inr.format(amount);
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

export function blankSupplierDraft(): SupplierDraft {
  return {
    name: '',
    code: '',
    contactPerson: '',
    type: '',
    description: '',
    phone: '',
    alternatePhone: '',
    email: '',
    website: '',
    gstin: '',
    pan: '',
    drugLicenseNumber: '',
    registrationNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pinCode: '',
    country: 'India',
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    ifsc: '',
    notes: '',
    status: 'Active',
  };
}

export function draftFromSupplier(supplier: Supplier): SupplierDraft {
  return {
    name: supplier.name,
    code: supplier.code,
    contactPerson: supplier.contactPerson,
    type: supplier.type,
    description: supplier.description,
    phone: supplier.phone,
    alternatePhone: supplier.alternatePhone,
    email: supplier.email,
    website: supplier.website,
    gstin: supplier.gstin,
    pan: supplier.pan,
    drugLicenseNumber: supplier.drugLicenseNumber,
    registrationNumber: supplier.registrationNumber,
    addressLine1: supplier.address.line1,
    addressLine2: supplier.address.line2,
    city: supplier.address.city,
    state: supplier.address.state,
    pinCode: supplier.address.pinCode,
    country: supplier.address.country,
    accountHolderName: supplier.bank.accountHolderName,
    bankName: supplier.bank.bankName,
    accountNumber: supplier.bank.accountNumber,
    ifsc: supplier.bank.ifsc,
    notes: supplier.notes,
    status: supplier.status,
  };
}

export function statusTone(status: SupplierStatus): StatusTone {
  return status === 'Active' ? 'success' : 'neutral';
}

export function paymentTone(status: PaymentStatus): StatusTone {
  switch (status) {
    case 'Paid':
      return 'success';
    case 'Partial':
      return 'warning';
    case 'Unpaid':
      return 'danger';
  }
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

export function inDateRange(iso: string, from: string, to: string): boolean {
  return (!from || iso >= from) && (!to || iso <= to);
}

export function paymentStatusFor(totalPurchase: number, outstanding: number): PaymentStatus {
  if (totalPurchase <= 0 || outstanding <= 0) {
    return 'Paid';
  }
  return outstanding < totalPurchase ? 'Partial' : 'Unpaid';
}

export function buildPurchaseSummary(
  supplierId: string,
  purchases: readonly SupplierPurchaseHistory[],
  payments: readonly SupplierPaymentHistory[],
): SupplierPurchaseSummary {
  const invoices = purchases.filter((row) => row.supplierId === supplierId);
  const paid = payments
    .filter((row) => row.supplierId === supplierId)
    .reduce((sum, row) => sum + row.amount, 0);
  const totalPurchaseAmount = invoices.reduce((sum, row) => sum + row.totalAmount, 0);
  const lastPurchaseDate =
    invoices
      .map((row) => row.purchaseDate)
      .sort((a, b) => b.localeCompare(a))
      .at(0) ?? null;
  return {
    supplierId,
    invoiceCount: invoices.length,
    totalPurchaseAmount,
    totalPaidAmount: paid,
    outstandingAmount: Math.max(0, totalPurchaseAmount - paid),
    lastPurchaseDate,
  };
}

export function buildSupplierViews(
  suppliers: readonly Supplier[],
  purchases: readonly SupplierPurchaseHistory[],
  payments: readonly SupplierPaymentHistory[],
): SupplierView[] {
  return suppliers.map((supplier) => {
    const summary = buildPurchaseSummary(supplier.id, purchases, payments);
    const paymentStatus = paymentStatusFor(summary.totalPurchaseAmount, summary.outstandingAmount);
    return {
      ...supplier,
      tone: statusTone(supplier.status),
      invoiceCount: summary.invoiceCount,
      totalPurchaseAmount: summary.totalPurchaseAmount,
      totalPaidAmount: summary.totalPaidAmount,
      outstandingAmount: summary.outstandingAmount,
      lastPurchaseDate: summary.lastPurchaseDate,
      paymentStatus,
      paymentTone: paymentTone(paymentStatus),
    };
  });
}

export function overduePurchases(
  purchases: readonly SupplierPurchaseHistory[],
  today: string,
): SupplierPurchaseHistory[] {
  return purchases.filter(
    (row) => row.outstandingAmount > 0 && daysBetween(row.purchaseDate, today) > OVERDUE_DAYS,
  );
}

export function recentTransactions(
  suppliers: readonly Supplier[],
  purchases: readonly SupplierPurchaseHistory[],
  payments: readonly SupplierPaymentHistory[],
  limit: number,
): SupplierTransaction[] {
  const names = new Map(suppliers.map((supplier) => [supplier.id, supplier.name]));
  const rows: SupplierTransaction[] = [
    ...purchases.map((row) => ({
      id: row.id,
      supplierId: row.supplierId,
      supplierName: names.get(row.supplierId) ?? 'Unknown supplier',
      kind: 'Purchase' as const,
      reference: row.invoiceNumber,
      date: row.purchaseDate,
      amount: row.totalAmount,
      status: row.paymentStatus,
    })),
    ...payments.map((row) => ({
      id: row.id,
      supplierId: row.supplierId,
      supplierName: names.get(row.supplierId) ?? 'Unknown supplier',
      kind: 'Payment' as const,
      reference: row.reference,
      date: row.paymentDate,
      amount: row.amount,
      status: row.status,
    })),
  ];
  return rows
    .sort((a, b) => b.date.localeCompare(a.date) || a.reference.localeCompare(b.reference, 'en'))
    .slice(0, limit);
}

export function validateSupplier(
  draft: SupplierDraft,
  suppliers: readonly Supplier[],
  ignoreId?: string,
): SupplierErrors {
  const errors: SupplierErrors = {};
  requireText(errors, 'name', draft.name, 'Enter the supplier name.', 2, 120);
  requireCode(errors, 'code', draft.code, 'Enter a supplier code.');
  if (!errors.code && taken(suppliers, ignoreId, (supplier) => supplier.code, draft.code)) {
    errors.code = 'This supplier code is already used.';
  }
  requireText(errors, 'contactPerson', draft.contactPerson, 'Enter the contact person.', 2, 80);
  if (!isSupplierType(draft.type)) {
    errors.type = 'Choose a supplier type.';
  }
  optionalText(errors, 'description', draft.description, 400);
  requirePhone(errors, 'phone', draft.phone, 'Enter a 10-digit Indian mobile number.');
  optionalPhone(errors, 'alternatePhone', draft.alternatePhone);
  if (!draft.email.trim()) {
    errors.email = 'Enter an email address.';
  } else if (!EMAIL_PATTERN.test(draft.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (draft.website.trim() && !WEBSITE_PATTERN.test(draft.website.trim())) {
    errors.website = 'Enter a valid website, or leave it empty.';
  }
  const gstin = draft.gstin.trim().toUpperCase();
  if (gstin && !GSTIN_PATTERN.test(gstin)) {
    errors.gstin = 'Enter a valid 15-character GSTIN, or leave it empty.';
  }
  const pan = draft.pan.trim().toUpperCase();
  if (pan && !PAN_PATTERN.test(pan)) {
    errors.pan = 'Enter a valid PAN, or leave it empty.';
  }
  optionalText(errors, 'drugLicenseNumber', draft.drugLicenseNumber, 40);
  optionalText(errors, 'registrationNumber', draft.registrationNumber, 40);
  requireText(errors, 'addressLine1', draft.addressLine1, 'Enter address line 1.', 3, 120);
  optionalText(errors, 'addressLine2', draft.addressLine2, 120);
  requireText(errors, 'city', draft.city, 'Enter the city.', 2, 60);
  requireText(errors, 'state', draft.state, 'Enter the state.', 2, 60);
  if (!PIN_PATTERN.test(draft.pinCode.trim())) {
    errors.pinCode = 'Enter a 6-digit PIN code.';
  }
  requireText(errors, 'country', draft.country, 'Enter the country.', 2, 60);
  optionalText(errors, 'accountHolderName', draft.accountHolderName, 80);
  optionalText(errors, 'bankName', draft.bankName, 80);
  const account = draft.accountNumber.replace(/\s/g, '');
  if (account && !ACCOUNT_PATTERN.test(account)) {
    errors.accountNumber = 'Enter 9 to 18 digits, or leave the account number empty.';
  }
  const ifsc = draft.ifsc.trim().toUpperCase();
  if (ifsc && !IFSC_PATTERN.test(ifsc)) {
    errors.ifsc = 'Enter a valid IFSC code, or leave it empty.';
  }
  optionalText(errors, 'notes', draft.notes, 240);
  if (!isStatus(draft.status)) {
    errors.status = 'Choose a status.';
  }
  return errors;
}

export function supplierFromDraft(
  draft: SupplierDraft,
  base: Supplier | null,
  today: string,
  id: string,
): Supplier {
  return {
    id,
    code: draft.code.trim().toUpperCase(),
    name: draft.name.trim(),
    contactPerson: draft.contactPerson.trim(),
    type: draft.type as SupplierType,
    description: draft.description.trim(),
    phone: digits(draft.phone),
    alternatePhone: digits(draft.alternatePhone),
    email: draft.email.trim(),
    website: draft.website.trim(),
    gstin: draft.gstin.trim().toUpperCase(),
    pan: draft.pan.trim().toUpperCase(),
    drugLicenseNumber: draft.drugLicenseNumber.trim(),
    registrationNumber: draft.registrationNumber.trim(),
    address: addressFromDraft(draft),
    bank: bankFromDraft(draft),
    notes: draft.notes.trim(),
    status: draft.status as SupplierStatus,
    registeredAt: base?.registeredAt ?? today,
    updatedAt: today,
  };
}

export function formatAddress(address: SupplierAddress): string {
  return [address.line1, address.line2, address.city, address.state, address.pinCode, address.country]
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(', ');
}

export function maskAccount(accountNumber: string): string {
  const digitsOnly = accountNumber.replace(/\s/g, '');
  if (digitsOnly.length < 4) {
    return digitsOnly ? '••••' : '—';
  }
  return `••••${digitsOnly.slice(-4)}`;
}

function addressFromDraft(draft: SupplierDraft): SupplierAddress {
  return {
    line1: draft.addressLine1.trim(),
    line2: draft.addressLine2.trim(),
    city: draft.city.trim(),
    state: draft.state.trim(),
    pinCode: draft.pinCode.trim(),
    country: draft.country.trim(),
  };
}

function bankFromDraft(draft: SupplierDraft): SupplierBankDetails {
  return {
    accountHolderName: draft.accountHolderName.trim(),
    bankName: draft.bankName.trim(),
    accountNumber: draft.accountNumber.replace(/\s/g, ''),
    ifsc: draft.ifsc.trim().toUpperCase(),
  };
}

function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00`);
  const end = Date.parse(`${to}T00:00:00`);
  return Math.round((end - start) / 86_400_000);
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

function requirePhone(
  errors: Record<string, string>,
  key: string,
  value: string,
  message: string,
): void {
  if (!PHONE_PATTERN.test(digits(value))) {
    errors[key] = message;
  }
}

function optionalPhone(errors: Record<string, string>, key: string, value: string): void {
  const phone = digits(value);
  if (phone && !PHONE_PATTERN.test(phone)) {
    errors[key] = 'Enter a 10-digit Indian mobile number, or leave it empty.';
  }
}

function digits(value: string): string {
  return value.replace(/\s/g, '');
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

function isSupplierType(value: string): value is SupplierType {
  return (SUPPLIER_TYPES as readonly string[]).includes(value);
}

function isStatus(value: string): value is SupplierStatus {
  return (SUPPLIER_STATUSES as readonly string[]).includes(value);
}

export function isPaymentStatus(value: string): value is PaymentStatus {
  return (PAYMENT_STATUSES as readonly string[]).includes(value);
}
