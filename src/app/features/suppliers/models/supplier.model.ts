import { SupplierAddress } from './supplier-address.model';
import { SupplierBankDetails } from './supplier-bank-details.model';
import { SupplierStatus } from './supplier-status.model';
import { SupplierType } from './supplier-type.model';

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  type: SupplierType;
  description: string;
  phone: string;
  alternatePhone: string;
  email: string;
  website: string;
  gstin: string;
  pan: string;
  drugLicenseNumber: string;
  registrationNumber: string;
  address: SupplierAddress;
  bank: SupplierBankDetails;
  notes: string;
  status: SupplierStatus;
  registeredAt: string;
  updatedAt: string;
}
