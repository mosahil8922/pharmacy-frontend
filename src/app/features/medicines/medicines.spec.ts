import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { medicineCategories } from './data/category.mock-data';
import { medicineCompanies } from './data/company.mock-data';
import {
  medicineInventorySnapshots,
  medicineSaleRanks,
  medicines,
} from './data/medicine.mock-data';
import { MedicineCategoryService } from './medicine-category.service';
import {
  MedicineDraft,
  blankMedicineDraft,
  buildMedicineViews,
  draftFromMedicine,
  isPrescription,
  topSold,
  validateCompany,
  validateMedicine,
} from './medicine.logic';
import { MedicineService } from './medicine.service';

describe('medicine catalogue rules', () => {
  const views = buildMedicineViews(
    medicines,
    medicineCategories,
    medicineCompanies,
    medicineInventorySnapshots,
  );

  it('keeps categories, companies, and the shelf snapshot aligned', () => {
    expect(views).toHaveLength(18);
    expect(views.filter((item) => item.status === 'Active')).toHaveLength(17);
    expect(views.filter((item) => isPrescription(item.prescriptionType))).toHaveLength(12);
    expect(views.reduce((sum, item) => sum + item.availableQuantity, 0)).toBe(874);
    expect(views.find((item) => item.id === 'med-pcm')).toMatchObject({
      availableQuantity: 98,
      batchCount: 2,
      nextExpiryDate: '2027-01-10',
      categoryName: 'Analgesic',
      companyName: 'Cipla',
      hasHistory: true,
    });
    expect(views.find((item) => item.id === 'med-eye')?.availableQuantity).toBe(0);
    expect(views.find((item) => item.id === 'med-azi')?.nextExpiryDate).toBeNull();
    expect(views.find((item) => item.id === 'med-vit')).toMatchObject({
      batchCount: 0,
      hasHistory: false,
    });
    expect(views.filter((item) => item.categoryId === 'cat-analgesic')).toHaveLength(3);
    expect(views.filter((item) => item.companyId === 'co-cipla')).toHaveLength(3);
    expect(topSold(views, medicineSaleRanks, 5)[0]?.medicine.id).toBe('med-dolo');
  });

  it('rejects a duplicate code, a duplicate barcode, and a reorder level outside the range', () => {
    const draft = draftFromMedicine(medicines[0]);
    draft.code = 'med-amx250';
    expect(
      validateMedicine(draft, medicines, medicineCategories, medicineCompanies, 'med-pcm').code,
    ).toMatch(/already used/);

    draft.code = 'MED-PCM500';
    draft.barcode = '8901234000024';
    expect(
      validateMedicine(draft, medicines, medicineCategories, medicineCompanies, 'med-pcm').barcode,
    ).toMatch(/already used/);

    draft.barcode = medicines[0].barcode;
    draft.minimumStock = '40';
    draft.maximumStock = '10';
    expect(
      validateMedicine(draft, medicines, medicineCategories, medicineCompanies, 'med-pcm')
        .maximumStock,
    ).toMatch(/cannot be below/);

    draft.maximumStock = '200';
    draft.reorderLevel = '1';
    expect(
      validateMedicine(draft, medicines, medicineCategories, medicineCompanies, 'med-pcm')
        .reorderLevel,
    ).toMatch(/between/);
  });

  it('rejects a company phone that is not a 10-digit Indian mobile', () => {
    const draft = {
      name: 'Northwind Pharma',
      code: 'NWP',
      contactPerson: 'Trade desk',
      phone: '12345',
      email: 'not-an-email',
      address: '',
      description: '',
      status: 'Active' as const,
    };
    const errors = validateCompany(draft, medicineCompanies);
    expect(errors.phone).toBeTruthy();
    expect(errors.email).toBeTruthy();
  });
});

describe('MedicineService catalogue edits', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  function catalogue(): MedicineService {
    return TestBed.inject(MedicineService);
  }

  it('updates a medicine without changing its id or shelf snapshot', () => {
    const service = catalogue();
    const original = service.records().find((item) => item.id === 'med-pcm');
    expect(original).toBeTruthy();
    const draft = draftFromMedicine(original!);
    draft.minimumStock = '41';
    draft.reorderLevel = '41';
    draft.maximumStock = '205';
    draft.notes = 'Counter pack';

    const saved = service.save(draft, 'med-pcm');
    const view = service.views().find((item) => item.id === 'med-pcm');

    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.medicine.id).toBe('med-pcm');
      expect(saved.medicine.hasHistory).toBe(true);
    }
    expect(view?.minimumStock).toBe(41);
    expect(view?.notes).toBe('Counter pack');
    expect(view?.availableQuantity).toBe(98);
    expect(view?.batchCount).toBe(2);
  });

  it('refuses to delete a medicine with history and deletes one without it', () => {
    const service = catalogue();
    expect(service.remove('med-pcm').ok).toBe(false);
    expect(service.records().some((item) => item.id === 'med-pcm')).toBe(true);

    const removed = service.remove('med-vit');
    expect(removed.ok).toBe(true);
    expect(service.records().some((item) => item.id === 'med-vit')).toBe(false);
    expect(service.overview().total).toBe(17);
  });

  it('adds a medicine under an active category and keeps the new id', () => {
    const service = catalogue();
    const saved = service.save(sampleDraft());
    expect(saved.ok).toBe(true);
    if (!saved.ok) {
      return;
    }
    expect(saved.medicine.id).toBe('med-1001');
    expect(saved.medicine.hasHistory).toBe(false);
    const view = service.views().find((item) => item.id === 'med-1001');
    expect(view?.availableQuantity).toBe(0);
    expect(view?.categoryName).toBe('Antihistamine');
    expect(service.remove('med-1001').ok).toBe(true);
  });

  it('blocks a new medicine on an inactive category and still counts assigned medicines', () => {
    const service = catalogue();
    const categories = TestBed.inject(MedicineCategoryService);
    expect(categories.setStatus('cat-antihistamine', 'Inactive')?.status).toBe('Inactive');
    expect(service.views().filter((item) => item.categoryId === 'cat-antihistamine')).toHaveLength(
      1,
    );

    const saved = service.save(sampleDraft());
    expect(saved.ok).toBe(false);
    if (!saved.ok) {
      expect(saved.errors.categoryId).toMatch(/active category/);
    }

    const duplicate = categories.save({
      name: 'Allergy',
      code: 'AHS',
      description: '',
      status: 'Active',
    });
    expect(duplicate.ok).toBe(false);
  });
});

function sampleDraft(): MedicineDraft {
  return {
    ...blankMedicineDraft(),
    name: 'Cetirizine Syrup',
    genericName: 'Cetirizine',
    code: 'MED-CETSYR',
    categoryId: 'cat-antihistamine',
    companyId: 'co-sun',
    dosageForm: 'Syrup',
    strength: '5 mg/5 ml',
    unit: 'Bottle',
    prescriptionType: 'Over the Counter',
    minimumStock: '10',
    maximumStock: '40',
    reorderLevel: '15',
    status: 'Active',
  };
}
