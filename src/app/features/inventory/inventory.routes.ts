import { Routes } from '@angular/router';

import { BatchManagement } from './pages/batch-management.component';
import { ExpiryManagement } from './pages/expiry-management.component';
import { InventoryLayout } from './inventory-layout.component';
import { InventoryOverview } from './pages/inventory-overview.component';
import { LowStock } from './pages/low-stock.component';
import { StockAdjustments } from './pages/stock-adjustments.component';
import { StockList } from './pages/stock-list.component';
import { StockMovements } from './pages/stock-movements.component';

export const inventoryRoutes: Routes = [
  {
    path: '',
    component: InventoryLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: InventoryOverview,
        data: { title: 'Inventory Overview' },
      },
      { path: 'stock', component: StockList, data: { title: 'Stock List' } },
      { path: 'batches', component: BatchManagement, data: { title: 'Batch Management' } },
      { path: 'low-stock', component: LowStock, data: { title: 'Low Stock' } },
      { path: 'expiry', component: ExpiryManagement, data: { title: 'Expiry Management' } },
      {
        path: 'adjustments',
        component: StockAdjustments,
        data: { title: 'Stock Adjustments' },
      },
      { path: 'movements', component: StockMovements, data: { title: 'Stock Movements' } },
    ],
  },
];
