import { PaymentMethod } from '../models/payment-method.model';
import { PaymentStatus } from '../models/payment-status.model';
import { SupplierPaymentHistory } from '../models/supplier-payment-history.model';

// shortcut: static payment sample, replace when Payment Management owns receipts.
export const supplierPayments: readonly SupplierPaymentHistory[] = [
  payment('pay-1001', 'sup-medplus', 'PAY-1001', '2026-11-08', 'NEFT', 85000, 'Paid', 'Settled PINV-1001'),
  payment('pay-1012', 'sup-medplus', 'PAY-1012', '2026-12-12', 'UPI', 42000, 'Paid', 'Settled PINV-1012'),
  payment('pay-1003', 'sup-apollo', 'PAY-1003', '2026-11-01', 'NEFT', 80000, 'Partial', 'Part payment on PINV-1003'),
  payment('pay-1004', 'sup-cipla', 'PAY-1004', '2026-11-25', 'Cheque', 64000, 'Paid', 'Settled PINV-1004'),
  payment('pay-1015', 'sup-cipla', 'PAY-1015', '2026-12-17', 'UPI', 14000, 'Partial', 'Advance on PINV-1015'),
  payment('pay-1006', 'sup-sun', 'PAY-1006', '2026-10-04', 'NEFT', 54000, 'Paid', 'Settled PINV-1006'),
  payment('pay-1011', 'sup-sun', 'PAY-1011', '2026-12-08', 'NEFT', 31000, 'Paid', 'Settled PINV-1011'),
  payment('pay-1007', 'sup-alkem', 'PAY-1007', '2026-10-20', 'Cash', 20000, 'Partial', 'Part payment on PINV-1007'),
  payment('pay-1008', 'sup-local', 'PAY-1008', '2026-12-02', 'UPI', 12500, 'Paid', 'Settled PINV-1008'),
  payment('pay-1019', 'sup-local', 'PAY-1019', '2026-12-20', 'Cash', 4000, 'Partial', 'Counter settlement'),
  payment('pay-1002', 'sup-north', 'PAY-1002', '2026-08-20', 'NEFT', 22000, 'Paid', 'Closed before pause'),
  payment('pay-1005', 'sup-coastal', 'PAY-1005', '2026-09-18', 'Cheque', 25000, 'Partial', 'Part payment on PINV-1005'),
  payment('pay-1009', 'sup-green', 'PAY-1009', '2026-11-14', 'UPI', 15400, 'Paid', 'Settled PINV-1009'),
  payment('pay-1010', 'sup-metro', 'PAY-1010', '2026-07-30', 'NEFT', 9800, 'Paid', 'Closed surgical invoice'),
  payment('pay-1017', 'sup-wellness', 'PAY-1017', '2026-12-16', 'UPI', 10000, 'Partial', 'Part payment on PINV-1017'),
];

function payment(
  id: string,
  supplierId: string,
  reference: string,
  paymentDate: string,
  method: PaymentMethod,
  amount: number,
  status: PaymentStatus,
  notes: string,
): SupplierPaymentHistory {
  return { id, supplierId, reference, paymentDate, method, amount, status, notes };
}
