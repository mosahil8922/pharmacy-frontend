import { DosageForm } from './dosage-form.model';
import { MedicineUnit } from './medicine-unit.model';
import { PrescriptionType } from './prescription-type.model';
import { RecordStatus } from './record-status.model';

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  brandName: string;
  code: string;
  barcode: string;
  description: string;
  categoryId: string;
  companyId: string;
  dosageForm: DosageForm;
  strength: string;
  composition: string;
  unit: MedicineUnit;
  prescriptionType: PrescriptionType;
  storageInstructions: string;
  minimumStock: number;
  maximumStock: number;
  reorderLevel: number;
  imageName: string;
  notes: string;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
  hasHistory: boolean;
}

/** Read-only shelf figures. Medicine Management does not change stock or batches. */
export interface MedicineInventorySnapshot {
  medicineId: string;
  availableQuantity: number;
  batchCount: number;
  nextExpiryDate: string | null;
}

export interface MedicineSaleRank {
  medicineId: string;
  unitsSold: number;
}
