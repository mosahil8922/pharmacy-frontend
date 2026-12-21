export const SUPPLIER_TYPES = [
  'Distributor',
  'Wholesaler',
  'Manufacturer',
  'Local Supplier',
] as const;

export type SupplierType = (typeof SUPPLIER_TYPES)[number];
