import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { supplierPayments } from './data/supplier-payment.mock-data';
import { supplierPurchases } from './data/supplier-purchase.mock-data';
import { suppliers } from './data/supplier.mock-data';
import {
  SupplierDraft,
  blankSupplierDraft,
  buildPurchaseSummary,
  buildSupplierViews,
  draftFromSupplier,
  overduePurchases,
  validateSupplier,
} from './supplier.logic';
import { SupplierService } from './supplier.service';

describe('supplier register rules', () => {
  const views = buildSupplierViews(suppliers, supplierPurchases, supplierPayments);

  it('keeps purchase and payment samples aligned with supplier totals', () => {
    expect(views).toHaveLength(12);
    expect(views.filter((item) => item.status === 'Active')).toHaveLength(10);
    expect(views.find((item) => item.id === 'sup-apollo')).toMatchObject({
      totalPurchaseAmount: 155000,
      totalPaidAmount: 80000,
      outstandingAmount: 75000,
      paymentStatus: 'Partial',
    });
    expect(buildPurchaseSummary('sup-medplus', supplierPurchases, supplierPayments)).toMatchObject({
      invoiceCount: 2,
      outstandingAmount: 0,
      lastPurchaseDate: '2026-12-10',
    });
    expect(overduePurchases(supplierPurchases, '2026-12-21').map((row) => row.invoiceNumber)).toEqual(
      expect.arrayContaining(['PINV-1003', 'PINV-1005', 'PINV-1007']),
    );
  });

  it('rejects a duplicate code, a bad phone, a bad GSTIN, and a bad PIN', () => {
    const draft = draftFromSupplier(suppliers[0]);
    draft.code = 'SUP-APOLLO';
    expect(validateSupplier(draft, suppliers, 'sup-medplus').code).toMatch(/already used/);

    draft.code = 'SUP-MEDPLUS';
    draft.phone = '12345';
    draft.email = 'not-an-email';
    draft.gstin = 'BADGSTIN';
    draft.pinCode = '012345';
    const errors = validateSupplier(draft, suppliers, 'sup-medplus');
    expect(errors.phone).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.gstin).toBeTruthy();
    expect(errors.pinCode).toBeTruthy();
  });
});

describe('SupplierService register edits', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  function register(): SupplierService {
    return TestBed.inject(SupplierService);
  }

  it('updates a supplier without changing its id', () => {
    const service = register();
    const original = service.records().find((item) => item.id === 'sup-medplus');
    expect(original).toBeTruthy();
    const draft = draftFromSupplier(original!);
    draft.contactPerson = 'Anita S. Sharma';
    draft.notes = 'Prefers morning deliveries';

    const saved = service.save(draft, 'sup-medplus');
    const view = service.views().find((item) => item.id === 'sup-medplus');

    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.supplier.id).toBe('sup-medplus');
    }
    expect(view?.contactPerson).toBe('Anita S. Sharma');
    expect(view?.notes).toBe('Prefers morning deliveries');
    expect(view?.totalPurchaseAmount).toBe(127000);
  });

  it('adds a supplier and keeps the new id', () => {
    const service = register();
    const saved = service.save(sampleDraft());
    expect(saved.ok).toBe(true);
    if (!saved.ok) {
      return;
    }
    expect(saved.supplier.id).toBe('sup-1001');
    expect(service.overview().total).toBe(13);
    expect(service.setStatus('sup-1001', 'Inactive').ok).toBe(true);
    expect(service.records().find((item) => item.id === 'sup-1001')?.status).toBe('Inactive');
  });
});

function sampleDraft(): SupplierDraft {
  return {
    ...blankSupplierDraft(),
    name: 'Harbour Drug Lines',
    code: 'SUP-HARBOUR',
    contactPerson: 'Lata Nambiar',
    type: 'Distributor',
    phone: '9876501099',
    email: 'harbour@example.com',
    addressLine1: 'Harbour Road',
    city: 'Kochi',
    state: 'Kerala',
    pinCode: '682002',
    country: 'India',
    status: 'Active',
  };
}
