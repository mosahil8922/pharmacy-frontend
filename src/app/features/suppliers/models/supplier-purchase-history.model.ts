import { PaymentStatus } from './payment-status.model';

/** Read-only sample. Purchase Management will own these invoices later. */
export interface SupplierPurchaseHistory {
  id: string;
  supplierId: string;
  invoiceNumber: string;
  purchaseDate: string;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  paymentStatus: PaymentStatus;
}
