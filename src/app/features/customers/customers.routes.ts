import { Routes } from '@angular/router';

import { CustomerDetails } from './pages/customer-details.component';
import { CustomerForm } from './pages/customer-form.component';
import { CustomerList } from './pages/customer-list.component';
import { CustomerOverview } from './pages/customer-overview.component';
import { CustomersLayout } from './customers-layout.component';

export const customersRoutes: Routes = [
  {
    path: '',
    component: CustomersLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: CustomerOverview,
        data: { title: 'Customer Overview' },
      },
      { path: 'list', component: CustomerList, data: { title: 'Customer List' } },
      { path: 'add', component: CustomerForm, data: { title: 'Add Customer' } },
      { path: ':id/edit', component: CustomerForm, data: { title: 'Edit Customer' } },
      { path: ':id', component: CustomerDetails, data: { title: 'Customer Details' } },
    ],
  },
];
