import { Routes } from '@angular/router';

import { MedicineForm } from './pages/medicine-form.component';
import { MedicineCategories } from './pages/medicine-categories.component';
import { MedicineCompanies } from './pages/medicine-companies.component';
import { MedicineDetails } from './pages/medicine-details.component';
import { MedicineList } from './pages/medicine-list.component';
import { MedicineOverview } from './pages/medicine-overview.component';
import { MedicinesLayout } from './medicines-layout.component';

export const medicinesRoutes: Routes = [
  {
    path: '',
    component: MedicinesLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: MedicineOverview,
        data: { title: 'Medicine Overview' },
      },
      { path: 'list', component: MedicineList, data: { title: 'Medicine List' } },
      { path: 'add', component: MedicineForm, data: { title: 'Add Medicine' } },
      { path: 'categories', component: MedicineCategories, data: { title: 'Categories' } },
      {
        path: 'companies',
        component: MedicineCompanies,
        data: { title: 'Companies / Manufacturers' },
      },
      { path: ':id/edit', component: MedicineForm, data: { title: 'Edit Medicine' } },
      { path: ':id', component: MedicineDetails, data: { title: 'Medicine Details' } },
    ],
  },
];
