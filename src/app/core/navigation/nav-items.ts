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
    summary: 'Medicines, batches, and stock levels will be managed here.',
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
    summary: 'Patient and clinic accounts will be kept here.',
  },
  {
    label: 'Suppliers',
    path: 'suppliers',
    icon: 'building-2',
    summary: 'Distributors and purchase contacts will be kept here.',
  },
  {
    label: 'Reports',
    path: 'reports',
    icon: 'chart-column',
    summary: 'Sales, stock, and expiry reports will be shown here.',
  },
];
