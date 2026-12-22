import { Route, Routes } from '@angular/router';

import { Shell } from './core/layout/shell/shell.component';
import { NAV_ITEMS } from './core/navigation/nav-items';

// Register a feature here once its routes exist.
// Any nav path without a loader opens the shared placeholder page.
const featureLoaders: Record<string, () => Promise<Routes>> = {
  dashboard: () => import('./features/dashboard/dashboard.routes').then((m) => m.dashboardRoutes),
  inventory: () => import('./features/inventory/inventory.routes').then((m) => m.inventoryRoutes),
  medicines: () => import('./features/medicines/medicines.routes').then((m) => m.medicinesRoutes),
  suppliers: () => import('./features/suppliers/suppliers.routes').then((m) => m.suppliersRoutes),
  customers: () => import('./features/customers/customers.routes').then((m) => m.customersRoutes),
};

function placeholderLoader(): Promise<Routes> {
  return import('./features/placeholder/placeholder.routes').then((m) => m.placeholderRoutes);
}

const childRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  ...NAV_ITEMS.map((item): Route => ({
    path: item.path,
    data: { title: item.label, summary: item.summary },
    loadChildren: featureLoaders[item.path] ?? placeholderLoader,
  })),
];

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: childRoutes,
  },
  { path: '**', redirectTo: 'dashboard' },
];
