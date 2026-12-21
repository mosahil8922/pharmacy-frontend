import { RecordStatus } from './record-status.model';

export interface MedicineCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  status: RecordStatus;
}
