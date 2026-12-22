import { StatusTone } from '../../shared/models/status-tone';
import { Customer } from './models/customer.model';
import { CustomerAddress } from './models/customer-address.model';
import { CUSTOMER_GENDERS, CustomerGender } from './models/customer-gender.model';
import { CustomerPurchaseHistory } from './models/customer-purchase-history.model';
import { CUSTOMER_STATUSES, CustomerStatus } from './models/customer-status.model';
import { CUSTOMER_TYPES, CustomerType } from './models/customer-type.model';
import { ORDER_STATUSES, OrderStatus } from './models/order-status.model';
import { PAYMENT_STATUSES, PaymentStatus } from './models/payment-status.model';

export const CUSTOMER_PAGE_SIZE = 8;
export const NEW_CUSTOMER_DAYS = 30;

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

const PHONE_PATTERN = /^[6-9]\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PIN_PATTERN = /^[1-9][0-9]{5}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface CustomerDraft {
  name: string;
  phone: string;
  alternatePhone: string;
  email: string;
  dateOfBirth: string;
  gender: CustomerGender | '';
  address: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  type: CustomerType | '';
  notes: string;
  status: CustomerStatus | '';
}

export type CustomerErrors = Partial<Record<keyof CustomerDraft, string>>;

export interface CustomerView extends Customer {
  tone: StatusTone;
  purchaseCount: number;
  totalSpent: number;
  lastPurchaseDate: string | null;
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

export function blankCustomerDraft(): CustomerDraft {
  return {
    name: '',
    phone: '',
    alternatePhone: '',
    email: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    country: 'India',
    type: 'Regular',
    notes: '',
    status: 'Active',
  };
}

export function draftFromCustomer(customer: Customer): CustomerDraft {
  return {
    name: customer.name,
    phone: customer.phone,
    alternatePhone: customer.alternatePhone,
    email: customer.email,
    dateOfBirth: customer.dateOfBirth,
    gender: customer.gender,
    address: customer.address.address,
    city: customer.address.city,
    state: customer.address.state,
    pinCode: customer.address.pinCode,
    country: customer.address.country,
    type: customer.type,
    notes: customer.notes,
    status: customer.status,
  };
}

export function statusTone(status: CustomerStatus): StatusTone {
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

export function orderTone(status: OrderStatus): StatusTone {
  switch (status) {
    case 'Completed':
      return 'success';
    case 'Pending':
      return 'warning';
    case 'Cancelled':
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

export function isNewCustomer(registeredAt: string, today: string): boolean {
  return registeredAt <= today && daysBetween(registeredAt, today) <= NEW_CUSTOMER_DAYS;
}

export function canSelectForSale(customer: Customer): boolean {
  return customer.status === 'Active';
}

export function buildCustomerViews(
  customers: readonly Customer[],
  purchases: readonly CustomerPurchaseHistory[],
): CustomerView[] {
  return customers.map((customer) => {
    const invoices = purchases.filter(
      (row) => row.customerId === customer.id && row.orderStatus !== 'Cancelled',
    );
    const lastPurchaseDate =
      invoices
        .map((row) => row.purchaseDate)
        .sort((a, b) => b.localeCompare(a))
        .at(0) ?? null;
    return {
      ...customer,
      tone: statusTone(customer.status),
      purchaseCount: invoices.length,
      totalSpent: invoices.reduce((sum, row) => sum + row.totalAmount, 0),
      lastPurchaseDate,
    };
  });
}

export function filterPurchases(
  purchases: readonly CustomerPurchaseHistory[],
  query: string,
  from: string,
  to: string,
): CustomerPurchaseHistory[] {
  const needle = query.trim().toLowerCase();
  return purchases.filter(
    (row) =>
      inDateRange(row.purchaseDate, from, to) &&
      (needle.length === 0 || row.invoiceNumber.toLowerCase().includes(needle)),
  );
}

export function validateCustomer(
  draft: CustomerDraft,
  customers: readonly Customer[],
  ignoreId?: string,
): CustomerErrors {
  const errors: CustomerErrors = {};
  requireText(errors, 'name', draft.name, 'Enter the customer name.', 2, 80);
  requirePhone(errors, 'phone', draft.phone, 'Enter a 10-digit Indian mobile number.');
  if (!errors.phone && takenPhone(customers, ignoreId, draft.phone)) {
    errors.phone = 'This phone number is already used.';
  }
  optionalPhone(errors, 'alternatePhone', draft.alternatePhone);
  if (
    !errors.phone &&
    !errors.alternatePhone &&
    digits(draft.alternatePhone) &&
    digits(draft.alternatePhone) === digits(draft.phone)
  ) {
    errors.alternatePhone = 'Use a different number from the primary phone.';
  }
  if (draft.email.trim() && !EMAIL_PATTERN.test(draft.email.trim())) {
    errors.email = 'Enter a valid email address, or leave it empty.';
  }
  if (draft.dateOfBirth.trim()) {
    if (!ISO_DATE_PATTERN.test(draft.dateOfBirth.trim()) || !isRealDate(draft.dateOfBirth.trim())) {
      errors.dateOfBirth = 'Enter a valid date of birth, or leave it empty.';
    } else if (draft.dateOfBirth.trim() > toIsoDate(new Date())) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    }
  }
  if (draft.gender && !isGender(draft.gender)) {
    errors.gender = 'Choose a gender, or leave it empty.';
  }
  optionalText(errors, 'address', draft.address, 160);
  optionalText(errors, 'city', draft.city, 60);
  optionalText(errors, 'state', draft.state, 60);
  if (draft.pinCode.trim() && !PIN_PATTERN.test(draft.pinCode.trim())) {
    errors.pinCode = 'Enter a 6-digit PIN code, or leave it empty.';
  }
  optionalText(errors, 'country', draft.country, 60);
  if (draft.type && !isCustomerType(draft.type)) {
    errors.type = 'Choose a customer type.';
  } else if (!draft.type) {
    errors.type = 'Choose a customer type.';
  }
  optionalText(errors, 'notes', draft.notes, 240);
  if (!isStatus(draft.status)) {
    errors.status = 'Choose a status.';
  }
  return errors;
}

export function customerFromDraft(
  draft: CustomerDraft,
  base: Customer | null,
  today: string,
  id: string,
): Customer {
  return {
    id,
    name: draft.name.trim(),
    phone: digits(draft.phone),
    alternatePhone: digits(draft.alternatePhone),
    email: draft.email.trim(),
    dateOfBirth: draft.dateOfBirth.trim(),
    gender: draft.gender,
    address: addressFromDraft(draft),
    type: (draft.type || 'Regular') as CustomerType,
    notes: draft.notes.trim(),
    status: draft.status as CustomerStatus,
    registeredAt: base?.registeredAt ?? today,
    updatedAt: today,
  };
}

export function formatAddress(address: CustomerAddress): string {
  return [address.address, address.city, address.state, address.pinCode, address.country]
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(', ');
}

function addressFromDraft(draft: CustomerDraft): CustomerAddress {
  return {
    address: draft.address.trim(),
    city: draft.city.trim(),
    state: draft.state.trim(),
    pinCode: draft.pinCode.trim(),
    country: draft.country.trim(),
  };
}

function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00`);
  const end = Date.parse(`${to}T00:00:00`);
  return Math.round((end - start) / 86_400_000);
}

function isRealDate(iso: string): boolean {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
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

function takenPhone(
  customers: readonly Customer[],
  ignoreId: string | undefined,
  phone: string,
): boolean {
  const needle = digits(phone);
  if (!needle) {
    return false;
  }
  return customers.some((customer) => customer.id !== ignoreId && customer.phone === needle);
}

function isCustomerType(value: string): value is CustomerType {
  return (CUSTOMER_TYPES as readonly string[]).includes(value);
}

function isGender(value: string): value is CustomerGender {
  return (CUSTOMER_GENDERS as readonly string[]).includes(value);
}

function isStatus(value: string): value is CustomerStatus {
  return (CUSTOMER_STATUSES as readonly string[]).includes(value);
}

export function isPaymentStatus(value: string): value is PaymentStatus {
  return (PAYMENT_STATUSES as readonly string[]).includes(value);
}

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}
