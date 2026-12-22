import { NavItem } from '../models/nav-item.model';

export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Dashboard',
    path: 'dashboard',
    icon: 'layout-dashboard',
    summary: 'Today’s counter at a glance.',
  },
  {
    label: 'Inventory',
    path: 'inventory',
    icon: 'package',
    summary: 'Medicines, batches, stock levels, and expiry.',
    children: [
      { label: 'Inventory Overview', path: '' },
      { label: 'Stock List', path: 'stock' },
      { label: 'Batch Management', path: 'batches' },
      { label: 'Low Stock', path: 'low-stock' },
      { label: 'Expiry Management', path: 'expiry' },
      { label: 'Stock Adjustments', path: 'adjustments' },
      { label: 'Stock Movements', path: 'movements' },
    ],
  },
  {
    label: 'Medicines',
    path: 'medicines',
    icon: 'pill',
    summary: 'Catalogue, categories, and manufacturers.',
    children: [
      { label: 'Medicine Overview', path: '' },
      { label: 'Medicine List', path: 'list' },
      { label: 'Categories', path: 'categories' },
      { label: 'Companies', path: 'companies' },
    ],
  },
  {
    label: 'Sales',
    path: 'sales',
    icon: 'shopping-cart',
    summary: 'Counter sales and invoices will be recorded here.',
  },
  {
    label: 'Purchases',
    path: 'purchases',
    icon: 'truck',
    summary: 'Supplier orders and goods receipts will be recorded here.',
  },
  {
    label: 'Customers',
    path: 'customers',
    icon: 'users',
    summary: 'Patient, walk-in, and clinic accounts.',
    children: [
      { label: 'Customer Overview', path: '' },
      { label: 'Customer List', path: 'list' },
    ],
  },
  {
    label: 'Suppliers',
    path: 'suppliers',
    icon: 'building-2',
    summary: 'Distributors and purchase contacts.',
    children: [
      { label: 'Supplier Overview', path: '' },
      { label: 'Supplier List', path: 'list' },
      { label: 'Payment Summary', path: 'payments' },
    ],
  },
  {
    label: 'Reports',
    path: 'reports',
    icon: 'chart-column',
    summary: 'Sales, stock, and expiry reports will be shown here.',
  },
];
