import { PaymentMethod } from './payment-method.model';
import { PaymentStatus } from './payment-status.model';

/** Read-only sample. Payment Management will own these records later. */
export interface SupplierPaymentHistory {
  id: string;
  supplierId: string;
  reference: string;
  paymentDate: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  notes: string;
}
