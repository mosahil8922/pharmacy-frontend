export interface SupplierPurchaseSummary {
  supplierId: string;
  invoiceCount: number;
  totalPurchaseAmount: number;
  totalPaidAmount: number;
  outstandingAmount: number;
  lastPurchaseDate: string | null;
}
