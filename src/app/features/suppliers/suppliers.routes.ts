import { Routes } from '@angular/router';

import { SupplierDetails } from './pages/supplier-details.component';
import { SupplierForm } from './pages/supplier-form.component';
import { SupplierList } from './pages/supplier-list.component';
import { SupplierOverview } from './pages/supplier-overview.component';
import { SupplierPaymentSummary } from './pages/supplier-payment-summary.component';
import { SuppliersLayout } from './suppliers-layout.component';

export const suppliersRoutes: Routes = [
  {
    path: '',
    component: SuppliersLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: SupplierOverview,
        data: { title: 'Supplier Overview' },
      },
      { path: 'list', component: SupplierList, data: { title: 'Supplier List' } },
      { path: 'add', component: SupplierForm, data: { title: 'Add Supplier' } },
      {
        path: 'payments',
        component: SupplierPaymentSummary,
        data: { title: 'Supplier Payment Summary' },
      },
      { path: ':id/edit', component: SupplierForm, data: { title: 'Edit Supplier' } },
      { path: ':id', component: SupplierDetails, data: { title: 'Supplier Details' } },
    ],
  },
];
