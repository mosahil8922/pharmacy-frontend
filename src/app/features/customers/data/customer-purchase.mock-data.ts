import { CustomerPurchaseHistory } from '../models/customer-purchase-history.model';
import { OrderStatus } from '../models/order-status.model';
import { PaymentStatus } from '../models/payment-status.model';

// shortcut: static sales sample, replace when POS & Sales Billing owns invoices.
export const customerPurchases: readonly CustomerPurchaseHistory[] = [
  purchase('sale-2001', 'cus-1001', 'INV-2001', '2026-10-04', 1850, 'Paid', 'Completed'),
  purchase('sale-2014', 'cus-1001', 'INV-2014', '2026-12-12', 2420, 'Paid', 'Completed'),
  purchase('sale-2002', 'cus-1002', 'INV-2002', '2026-09-18', 12600, 'Paid', 'Completed'),
  purchase('sale-2018', 'cus-1002', 'INV-2018', '2026-12-18', 8400, 'Partial', 'Pending'),
  purchase('sale-2003', 'cus-1003', 'INV-2003', '2026-11-09', 980, 'Paid', 'Completed'),
  purchase('sale-2015', 'cus-1003', 'INV-2015', '2026-12-14', 640, 'Unpaid', 'Pending'),
  purchase('sale-2004', 'cus-1004', 'INV-2004', '2026-08-27', 430, 'Paid', 'Completed'),
  purchase('sale-2011', 'cus-1004', 'INV-2011', '2026-12-06', 760, 'Paid', 'Completed'),
  purchase('sale-2005', 'cus-1005', 'INV-2005', '2026-07-15', 1120, 'Paid', 'Completed'),
  purchase('sale-2006', 'cus-1006', 'INV-2006', '2026-10-21', 9800, 'Paid', 'Completed'),
  purchase('sale-2016', 'cus-1006', 'INV-2016', '2026-12-16', 5400, 'Unpaid', 'Pending'),
  purchase('sale-2007', 'cus-1007', 'INV-2007', '2026-11-22', 1540, 'Paid', 'Completed'),
  purchase('sale-2019', 'cus-1007', 'INV-2019', '2026-12-19', 890, 'Partial', 'Completed'),
  purchase('sale-2008', 'cus-1008', 'INV-2008', '2026-12-01', 520, 'Paid', 'Completed'),
  purchase('sale-2009', 'cus-1009', 'INV-2009', '2026-11-11', 2100, 'Paid', 'Completed'),
  purchase('sale-2010', 'cus-1010', 'INV-2010', '2026-06-30', 375, 'Paid', 'Completed'),
  purchase('sale-2012', 'cus-1011', 'INV-2012', '2026-12-10', 280, 'Paid', 'Completed'),
  purchase('sale-2017', 'cus-1012', 'INV-2017', '2026-12-20', 6700, 'Unpaid', 'Pending'),
  purchase('sale-2013', 'cus-1001', 'INV-2013', '2026-11-28', 310, 'Paid', 'Cancelled'),
];

function purchase(
  id: string,
  customerId: string,
  invoiceNumber: string,
  purchaseDate: string,
  totalAmount: number,
  paymentStatus: PaymentStatus,
  orderStatus: OrderStatus,
): CustomerPurchaseHistory {
  return {
    id,
    customerId,
    invoiceNumber,
    purchaseDate,
    totalAmount,
    paymentStatus,
    orderStatus,
  };
}
