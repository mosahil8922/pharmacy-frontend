import { medicineCategories } from './category.mock-data';
import { medicineCompanies } from './company.mock-data';
import { DosageForm } from '../models/dosage-form.model';
import { MedicineUnit } from '../models/medicine-unit.model';
import { Medicine, MedicineInventorySnapshot, MedicineSaleRank } from '../models/medicine.model';
import { PrescriptionType } from '../models/prescription-type.model';
import { RecordStatus } from '../models/record-status.model';

const room = 'Store below 25°C, away from moisture and sunlight.';
const cold = 'Store at 2–8°C. Do not freeze.';

// Shelf figures match the inventory sample on 18 Dec 2026.
// shortcut: static copy, replace with the inventory API when both modules share one.
export const medicineInventorySnapshots: readonly MedicineInventorySnapshot[] = [
  snap('med-pcm', 98, 2, '2027-01-10'),
  snap('med-amx', 8, 1, '2027-02-02'),
  snap('med-cet', 6, 1, '2027-08-01'),
  snap('med-ors', 15, 1, '2027-03-14'),
  snap('med-azi', 0, 1, null),
  snap('med-ins', 6, 2, '2026-11-30'),
  snap('med-sal', 29, 2, '2027-02-21'),
  snap('med-pan', 140, 1, '2028-09-01'),
  snap('med-met', 200, 2, '2027-12-01'),
  snap('med-ibu', 45, 1, '2027-05-20'),
  snap('med-syr', 4, 1, '2027-01-02'),
  snap('med-gel', 22, 1, '2028-06-30'),
  snap('med-eye', 0, 1, '2026-10-01'),
  snap('med-ome', 76, 2, '2027-03-01'),
  snap('med-aml', 43, 2, '2026-12-20'),
  snap('med-dolo', 182, 2, '2027-01-25'),
];

export const medicineSaleRanks: readonly MedicineSaleRank[] = [
  { medicineId: 'med-dolo', unitsSold: 420 },
  { medicineId: 'med-pcm', unitsSold: 386 },
  { medicineId: 'med-cet', unitsSold: 214 },
  { medicineId: 'med-pan', unitsSold: 168 },
  { medicineId: 'med-met', unitsSold: 151 },
];

export const medicines: readonly Medicine[] = [
  med({
    id: 'med-pcm',
    name: 'Paracetamol 500 mg',
    genericName: 'Paracetamol',
    brandName: 'Calpol',
    code: 'MED-PCM500',
    barcode: '8901234000017',
    categoryId: 'cat-analgesic',
    companyId: 'co-cipla',
    dosageForm: 'Tablet',
    strength: '500 mg',
    composition: 'Paracetamol 500 mg',
    unit: 'Strip',
    prescriptionType: 'Over the Counter',
    minimumStock: 40,
    createdAt: '2026-01-08',
    updatedAt: '2026-12-17',
    description: 'Fever and mild pain tablets for the counter.',
  }),
  med({
    id: 'med-amx',
    name: 'Amoxicillin 250 mg',
    genericName: 'Amoxicillin',
    brandName: 'Mox',
    code: 'MED-AMX250',
    barcode: '8901234000024',
    categoryId: 'cat-antibiotic',
    companyId: 'co-alkem',
    dosageForm: 'Capsule',
    strength: '250 mg',
    composition: 'Amoxicillin trihydrate equivalent to amoxicillin 250 mg',
    unit: 'Strip',
    prescriptionType: 'Schedule H',
    minimumStock: 30,
    createdAt: '2026-02-02',
    updatedAt: '2026-12-16',
    description: 'Oral penicillin used for common bacterial infections.',
  }),
  med({
    id: 'med-cet',
    name: 'Cetirizine 10 mg',
    genericName: 'Cetirizine',
    brandName: 'Alerid',
    code: 'MED-CET10',
    barcode: '8901234000031',
    categoryId: 'cat-antihistamine',
    companyId: 'co-sun',
    dosageForm: 'Tablet',
    strength: '10 mg',
    composition: 'Cetirizine hydrochloride 10 mg',
    unit: 'Strip',
    prescriptionType: 'Over the Counter',
    minimumStock: 25,
    createdAt: '2026-02-14',
    updatedAt: '2026-12-15',
    description: 'Once-daily antihistamine for allergy and cold symptoms.',
  }),
  med({
    id: 'med-ors',
    name: 'ORS',
    genericName: 'Oral rehydration salts',
    brandName: 'Electral',
    code: 'MED-ORS',
    barcode: '8901234000048',
    categoryId: 'cat-electro',
    companyId: 'co-mankind',
    dosageForm: 'Sachet',
    strength: '21.8 g',
    composition: 'WHO formula oral rehydration salts',
    unit: 'Sachet',
    prescriptionType: 'Over the Counter',
    minimumStock: 50,
    createdAt: '2026-03-01',
    updatedAt: '2026-12-14',
    description: 'Sachets mixed in drinking water for dehydration.',
  }),
  med({
    id: 'med-azi',
    name: 'Azithromycin 500 mg',
    genericName: 'Azithromycin',
    brandName: 'Azee',
    code: 'MED-AZI500',
    barcode: '8901234000055',
    categoryId: 'cat-antibiotic',
    companyId: 'co-cipla',
    dosageForm: 'Tablet',
    strength: '500 mg',
    composition: 'Azithromycin 500 mg',
    unit: 'Strip',
    prescriptionType: 'Schedule H',
    minimumStock: 20,
    createdAt: '2026-03-12',
    updatedAt: '2026-12-10',
    description: 'Macrolide antibiotic, usually a short course.',
  }),
  med({
    id: 'med-ins',
    name: 'Insulin Glargine 100 IU/ml',
    genericName: 'Insulin glargine',
    brandName: 'Basalog',
    code: 'MED-INS100',
    barcode: '8901234000062',
    categoryId: 'cat-diabetes',
    companyId: 'co-biocon',
    dosageForm: 'Injection',
    strength: '100 IU/ml',
    composition: 'Insulin glargine 100 IU/ml',
    unit: 'Vial',
    prescriptionType: 'Prescription',
    minimumStock: 10,
    createdAt: '2026-04-01',
    updatedAt: '2026-12-12',
    storageInstructions: cold,
    description: 'Long-acting insulin vial. Keep on the cold chain.',
    notes: 'Discard if the vial has been frozen.',
  }),
  med({
    id: 'med-sal',
    name: 'Salbutamol Inhaler 100 mcg',
    genericName: 'Salbutamol',
    brandName: 'Asthalin',
    code: 'MED-SAL100',
    barcode: '8901234000079',
    categoryId: 'cat-respiratory',
    companyId: 'co-cipla',
    dosageForm: 'Inhaler',
    strength: '100 mcg',
    composition: 'Salbutamol 100 mcg per actuation',
    unit: 'Piece',
    prescriptionType: 'Schedule H',
    minimumStock: 12,
    createdAt: '2026-04-18',
    updatedAt: '2026-12-11',
    description: 'Reliever inhaler for wheeze and acute breathlessness.',
  }),
  med({
    id: 'med-pan',
    name: 'Pantoprazole 40 mg',
    genericName: 'Pantoprazole',
    brandName: 'Pantocid',
    code: 'MED-PAN40',
    barcode: '8901234000086',
    categoryId: 'cat-gi',
    companyId: 'co-drl',
    dosageForm: 'Tablet',
    strength: '40 mg',
    composition: 'Pantoprazole 40 mg',
    unit: 'Strip',
    prescriptionType: 'Schedule H',
    minimumStock: 30,
    createdAt: '2026-05-02',
    updatedAt: '2026-12-09',
    description: 'Proton pump inhibitor for acidity and reflux.',
  }),
  med({
    id: 'med-met',
    name: 'Metformin 500 mg',
    genericName: 'Metformin',
    brandName: 'Glycomet',
    code: 'MED-MET500',
    barcode: '8901234000093',
    categoryId: 'cat-diabetes',
    companyId: 'co-usv',
    dosageForm: 'Tablet',
    strength: '500 mg',
    composition: 'Metformin hydrochloride 500 mg',
    unit: 'Strip',
    prescriptionType: 'Schedule H',
    minimumStock: 40,
    createdAt: '2026-05-20',
    updatedAt: '2026-12-08',
    description: 'First-line oral medicine for type 2 diabetes.',
  }),
  med({
    id: 'med-ibu',
    name: 'Ibuprofen 400 mg',
    genericName: 'Ibuprofen',
    brandName: 'Brufen',
    code: 'MED-IBU400',
    barcode: '8901234000109',
    categoryId: 'cat-analgesic',
    companyId: 'co-abbott',
    dosageForm: 'Tablet',
    strength: '400 mg',
    composition: 'Ibuprofen 400 mg',
    unit: 'Strip',
    prescriptionType: 'Prescription',
    minimumStock: 20,
    createdAt: '2026-12-02',
    updatedAt: '2026-12-18',
    description: 'NSAID tablet for pain and inflammation.',
  }),
  med({
    id: 'med-syr',
    name: 'Cough Syrup DX',
    genericName: 'Dextromethorphan, chlorpheniramine, phenylephrine',
    brandName: 'Alex',
    code: 'MED-SYRDX',
    barcode: '8901234000116',
    categoryId: 'cat-respiratory',
    companyId: 'co-mankind',
    dosageForm: 'Syrup',
    strength: '100 ml',
    composition: 'Dextromethorphan, chlorpheniramine maleate, and phenylephrine',
    unit: 'Bottle',
    prescriptionType: 'Schedule H',
    minimumStock: 15,
    createdAt: '2026-06-11',
    updatedAt: '2026-12-07',
    description: 'Cough syrup bottle for dry cough and cold.',
  }),
  med({
    id: 'med-gel',
    name: 'Diclofenac Gel',
    genericName: 'Diclofenac',
    brandName: 'Volini',
    code: 'MED-GEL',
    barcode: '8901234000123',
    categoryId: 'cat-derma',
    companyId: 'co-sun',
    dosageForm: 'Gel',
    strength: '1% w/w',
    composition: 'Diclofenac diethylamine 1.16% w/w',
    unit: 'Tube',
    prescriptionType: 'Over the Counter',
    minimumStock: 10,
    createdAt: '2026-06-30',
    updatedAt: '2026-08-30',
    description: 'Topical gel for muscle and joint pain.',
  }),
  med({
    id: 'med-eye',
    name: 'Ciprofloxacin Eye Drops',
    genericName: 'Ciprofloxacin',
    brandName: 'Ciplox',
    code: 'MED-EYE',
    barcode: '8901234000130',
    categoryId: 'cat-eye',
    companyId: 'co-alcon',
    dosageForm: 'Drops',
    strength: '0.3% w/v',
    composition: 'Ciprofloxacin 0.3% w/v',
    unit: 'Bottle',
    prescriptionType: 'Schedule H',
    minimumStock: 8,
    createdAt: '2026-07-04',
    updatedAt: '2026-09-02',
    description: 'Antibiotic eye drops. Discard four weeks after opening.',
  }),
  med({
    id: 'med-ome',
    name: 'Omeprazole 20 mg',
    genericName: 'Omeprazole',
    brandName: 'Omez',
    code: 'MED-OME20',
    barcode: '8901234000147',
    categoryId: 'cat-gi',
    companyId: 'co-drl',
    dosageForm: 'Capsule',
    strength: '20 mg',
    composition: 'Omeprazole 20 mg',
    unit: 'Strip',
    prescriptionType: 'Schedule H',
    minimumStock: 25,
    createdAt: '2026-07-19',
    updatedAt: '2026-12-04',
    description: 'Capsule for acidity, taken before meals.',
  }),
  med({
    id: 'med-aml',
    name: 'Amlodipine 5 mg',
    genericName: 'Amlodipine',
    brandName: 'Amlong',
    code: 'MED-AML5',
    barcode: '8901234000154',
    categoryId: 'cat-cardiac',
    companyId: 'co-sun',
    dosageForm: 'Tablet',
    strength: '5 mg',
    composition: 'Amlodipine besylate equivalent to amlodipine 5 mg',
    unit: 'Strip',
    prescriptionType: 'Schedule H',
    minimumStock: 20,
    createdAt: '2026-08-08',
    updatedAt: '2026-12-03',
    description: 'Calcium channel blocker for blood pressure.',
  }),
  med({
    id: 'med-dolo',
    name: 'Dolo 650',
    genericName: 'Paracetamol',
    brandName: 'Dolo',
    code: 'MED-DOLO650',
    barcode: '8901234000161',
    categoryId: 'cat-analgesic',
    companyId: 'co-micro',
    dosageForm: 'Tablet',
    strength: '650 mg',
    composition: 'Paracetamol 650 mg',
    unit: 'Strip',
    prescriptionType: 'Over the Counter',
    minimumStock: 50,
    createdAt: '2026-12-10',
    updatedAt: '2026-12-18',
    description: 'Higher-strength paracetamol used widely at the counter.',
  }),
  med({
    id: 'med-vit',
    name: 'Vitamin C 500 mg',
    genericName: 'Ascorbic acid',
    brandName: 'Limcee',
    code: 'MED-VITC',
    barcode: '8901234000178',
    categoryId: 'cat-vitamin',
    companyId: 'co-abbott',
    dosageForm: 'Tablet',
    strength: '500 mg',
    composition: 'Ascorbic acid 500 mg',
    unit: 'Strip',
    prescriptionType: 'Over the Counter',
    minimumStock: 20,
    createdAt: '2026-12-17',
    updatedAt: '2026-12-17',
    hasHistory: false,
    description: 'Chewable vitamin. No batches have been received yet.',
  }),
  med({
    id: 'med-alp',
    name: 'Alprazolam 0.5 mg',
    genericName: 'Alprazolam',
    brandName: 'Restyl',
    code: 'MED-ALP05',
    barcode: '8901234000185',
    categoryId: 'cat-cns',
    companyId: 'co-sun',
    dosageForm: 'Tablet',
    strength: '0.5 mg',
    composition: 'Alprazolam 0.5 mg',
    unit: 'Strip',
    prescriptionType: 'Schedule H1',
    minimumStock: 5,
    createdAt: '2026-11-20',
    updatedAt: '2026-12-01',
    status: 'Inactive',
    hasHistory: false,
    description: 'Schedule H1 tablet. Inactive until the register is approved.',
    notes: 'Do not display on the open counter.',
  }),
];

interface MedInput {
  id: string;
  name: string;
  genericName: string;
  brandName: string;
  code: string;
  barcode: string;
  categoryId: string;
  companyId: string;
  dosageForm: DosageForm;
  strength: string;
  composition: string;
  unit: MedicineUnit;
  prescriptionType: PrescriptionType;
  minimumStock: number;
  createdAt: string;
  updatedAt: string;
  description: string;
  storageInstructions?: string;
  notes?: string;
  status?: RecordStatus;
  hasHistory?: boolean;
}

function med(input: MedInput): Medicine {
  return {
    id: input.id,
    name: input.name,
    genericName: input.genericName,
    brandName: input.brandName,
    code: input.code,
    barcode: input.barcode,
    description: input.description,
    categoryId: input.categoryId,
    companyId: input.companyId,
    dosageForm: input.dosageForm,
    strength: input.strength,
    composition: input.composition,
    unit: input.unit,
    prescriptionType: input.prescriptionType,
    storageInstructions: input.storageInstructions ?? room,
    minimumStock: input.minimumStock,
    maximumStock: input.minimumStock * 5,
    reorderLevel: input.minimumStock,
    imageName: '',
    notes: input.notes ?? '',
    status: input.status ?? 'Active',
    createdAt: input.createdAt,
    updatedAt: input.updatedAt,
    hasHistory: input.hasHistory ?? true,
  };
}

function snap(
  medicineId: string,
  availableQuantity: number,
  batchCount: number,
  nextExpiryDate: string | null,
): MedicineInventorySnapshot {
  return { medicineId, availableQuantity, batchCount, nextExpiryDate };
}

assertMedicines(medicines, medicineInventorySnapshots, medicineSaleRanks);

function assertMedicines(
  rows: readonly Medicine[],
  snapshots: readonly MedicineInventorySnapshot[],
  ranks: readonly MedicineSaleRank[],
): void {
  const categoryIds = new Set(medicineCategories.map((category) => category.id));
  const companyIds = new Set(medicineCompanies.map((company) => company.id));
  const ids = new Set<string>();
  const codes = new Set<string>();
  const barcodes = new Set<string>();
  for (const row of rows) {
    if (ids.has(row.id) || codes.has(row.code.toLowerCase()) || barcodes.has(row.barcode)) {
      throw new Error(`Duplicate medicine ${row.id}`);
    }
    if (!categoryIds.has(row.categoryId) || !companyIds.has(row.companyId)) {
      throw new Error(`${row.id} points at a missing category or company`);
    }
    if (
      row.reorderLevel < row.minimumStock ||
      row.reorderLevel > row.maximumStock ||
      row.updatedAt < row.createdAt
    ) {
      throw new Error(`${row.id} has inconsistent levels or dates`);
    }
    ids.add(row.id);
    codes.add(row.code.toLowerCase());
    barcodes.add(row.barcode);
  }
  const seenSnapshots = new Set<string>();
  for (const snapshot of snapshots) {
    if (!ids.has(snapshot.medicineId) || seenSnapshots.has(snapshot.medicineId)) {
      throw new Error(`Bad inventory snapshot ${snapshot.medicineId}`);
    }
    if (
      snapshot.batchCount === 0 &&
      (snapshot.availableQuantity !== 0 || snapshot.nextExpiryDate)
    ) {
      throw new Error(`${snapshot.medicineId} snapshot has stock without batches`);
    }
    seenSnapshots.add(snapshot.medicineId);
  }
  for (const rank of ranks) {
    if (!ids.has(rank.medicineId)) {
      throw new Error(`Sale rank ${rank.medicineId} has no medicine`);
    }
  }
}
