import { OrderStatus } from './order-status.model';
import { PaymentStatus } from './payment-status.model';

/** Read-only sample. POS & Sales Billing will own these invoices later. */
export interface CustomerPurchaseHistory {
  id: string;
  customerId: string;
  invoiceNumber: string;
  purchaseDate: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
}
