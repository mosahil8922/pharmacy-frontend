import { PaymentStatus } from '../models/payment-status.model';
import { SupplierPurchaseHistory } from '../models/supplier-purchase-history.model';

// shortcut: static purchase sample, replace when Purchase Management owns invoices.
export const supplierPurchases: readonly SupplierPurchaseHistory[] = [
  purchase('pur-1001', 'sup-medplus', 'PINV-1001', '2026-11-02', 85000, 85000),
  purchase('pur-1012', 'sup-medplus', 'PINV-1012', '2026-12-10', 42000, 42000),
  purchase('pur-1003', 'sup-apollo', 'PINV-1003', '2026-10-15', 120000, 80000),
  purchase('pur-1018', 'sup-apollo', 'PINV-1018', '2026-12-18', 35000, 0),
  purchase('pur-1004', 'sup-cipla', 'PINV-1004', '2026-11-20', 64000, 64000),
  purchase('pur-1015', 'sup-cipla', 'PINV-1015', '2026-12-14', 28000, 14000),
  purchase('pur-1006', 'sup-sun', 'PINV-1006', '2026-09-28', 54000, 54000),
  purchase('pur-1011', 'sup-sun', 'PINV-1011', '2026-12-06', 31000, 31000),
  purchase('pur-1007', 'sup-alkem', 'PINV-1007', '2026-10-08', 47000, 20000),
  purchase('pur-1016', 'sup-alkem', 'PINV-1016', '2026-12-16', 19000, 0),
  purchase('pur-1008', 'sup-local', 'PINV-1008', '2026-12-01', 12500, 12500),
  purchase('pur-1019', 'sup-local', 'PINV-1019', '2026-12-19', 8600, 4000),
  purchase('pur-1002', 'sup-north', 'PINV-1002', '2026-08-12', 22000, 22000),
  purchase('pur-1005', 'sup-coastal', 'PINV-1005', '2026-09-04', 76000, 25000),
  purchase('pur-1014', 'sup-coastal', 'PINV-1014', '2026-12-11', 18000, 0),
  purchase('pur-1009', 'sup-green', 'PINV-1009', '2026-11-11', 15400, 15400),
  purchase('pur-1010', 'sup-metro', 'PINV-1010', '2026-07-22', 9800, 9800),
  purchase('pur-1017', 'sup-wellness', 'PINV-1017', '2026-12-15', 24600, 10000),
  purchase('pur-1020', 'sup-apex', 'PINV-1020', '2026-12-20', 17300, 0),
];

function purchase(
  id: string,
  supplierId: string,
  invoiceNumber: string,
  purchaseDate: string,
  totalAmount: number,
  paidAmount: number,
): SupplierPurchaseHistory {
  const outstandingAmount = totalAmount - paidAmount;
  return {
    id,
    supplierId,
    invoiceNumber,
    purchaseDate,
    totalAmount,
    paidAmount,
    outstandingAmount,
    paymentStatus: statusFor(paidAmount, outstandingAmount),
  };
}

function statusFor(paidAmount: number, outstandingAmount: number): PaymentStatus {
  if (outstandingAmount === 0) {
    return 'Paid';
  }
  return paidAmount > 0 ? 'Partial' : 'Unpaid';
}
