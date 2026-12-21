import { RecordStatus } from './record-status.model';

export interface MedicineCompany {
  id: string;
  name: string;
  code: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  description: string;
  status: RecordStatus;
}
