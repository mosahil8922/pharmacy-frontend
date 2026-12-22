import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { customerPurchases } from './data/customer-purchase.mock-data';
import { customers } from './data/customer.mock-data';
import {
  CustomerDraft,
  blankCustomerDraft,
  buildCustomerViews,
  canSelectForSale,
  draftFromCustomer,
  filterPurchases,
  validateCustomer,
} from './customer.logic';
import { CustomerPurchaseService } from './customer-purchase.service';
import { CustomerService } from './customer.service';

describe('customer register rules', () => {
  const views = buildCustomerViews(customers, customerPurchases);

  it('keeps purchase samples aligned with customer totals', () => {
    expect(views).toHaveLength(12);
    expect(views.filter((item) => item.status === 'Active')).toHaveLength(10);
    expect(views.find((item) => item.id === 'cus-1001')).toMatchObject({
      purchaseCount: 2,
      totalSpent: 4270,
      lastPurchaseDate: '2026-12-12',
    });
    expect(views.find((item) => item.id === 'cus-1002')?.totalSpent).toBe(21000);
    expect(
      filterPurchases(
        customerPurchases.filter((row) => row.customerId === 'cus-1001'),
        'INV-2014',
        '2026-12-01',
        '2026-12-31',
      ).map((row) => row.invoiceNumber),
    ).toEqual(['INV-2014']);
  });

  it('rejects a duplicate phone, a bad phone, and a bad email', () => {
    const draft = draftFromCustomer(customers[0]);
    draft.phone = '9876502002';
    expect(validateCustomer(draft, customers, 'cus-1001').phone).toMatch(/already used/);

    draft.phone = '12345';
    draft.email = 'not-an-email';
    const errors = validateCustomer(draft, customers, 'cus-1001');
    expect(errors.phone).toBeTruthy();
    expect(errors.email).toBeTruthy();
  });

  it('keeps inactive customers out of new-sale selection', () => {
    expect(canSelectForSale(customers.find((item) => item.id === 'cus-1005')!)).toBe(false);
    expect(canSelectForSale(customers.find((item) => item.id === 'cus-1001')!)).toBe(true);
  });
});

describe('CustomerService register edits', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  function register(): CustomerService {
    return TestBed.inject(CustomerService);
  }

  it('updates a customer without changing its id or purchase history', () => {
    const service = register();
    const purchases = TestBed.inject(CustomerPurchaseService);
    const original = service.records().find((item) => item.id === 'cus-1001');
    expect(original).toBeTruthy();
    const historyBefore = purchases.forCustomer('cus-1001');
    const draft = draftFromCustomer(original!);
    draft.notes = 'Prefers morning pickup';
    draft.city = 'Thane';

    const saved = service.save(draft, 'cus-1001');
    const view = service.views().find((item) => item.id === 'cus-1001');

    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.customer.id).toBe('cus-1001');
    }
    expect(view?.notes).toBe('Prefers morning pickup');
    expect(view?.address.city).toBe('Thane');
    expect(view?.totalSpent).toBe(4270);
    expect(purchases.forCustomer('cus-1001')).toEqual(historyBefore);
  });

  it('adds a customer, deactivates it, and refuses to delete one with history', () => {
    const service = register();
    const saved = service.save(sampleDraft());
    expect(saved.ok).toBe(true);
    if (!saved.ok) {
      return;
    }
    expect(saved.customer.id).toBe('cus-1013');
    expect(service.overview().total).toBe(13);
    expect(service.setStatus('cus-1013', 'Inactive').ok).toBe(true);
    expect(service.records().find((item) => item.id === 'cus-1013')?.status).toBe('Inactive');
    expect(service.selectableForSale().some((item) => item.id === 'cus-1013')).toBe(false);
    expect(service.remove('cus-1001').ok).toBe(false);
    expect(service.records().some((item) => item.id === 'cus-1001')).toBe(true);
    expect(service.remove('cus-1013').ok).toBe(true);
  });
});

function sampleDraft(): CustomerDraft {
  return {
    ...blankCustomerDraft(),
    name: 'Harbour Clinic',
    phone: '9876502099',
    email: 'harbour.clinic@example.com',
    city: 'Kochi',
    state: 'Kerala',
    pinCode: '682002',
    country: 'India',
    type: 'Wholesale',
    status: 'Active',
  };
}
