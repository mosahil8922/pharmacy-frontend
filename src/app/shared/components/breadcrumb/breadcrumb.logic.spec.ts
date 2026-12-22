import { describe, expect, it } from 'vitest';

import { buildBreadcrumbs } from './breadcrumb.logic';

describe('buildBreadcrumbs', () => {
  const names: Record<string, string> = {
    'cus-1004': 'Anil Deshmukh',
    'med-pcm': 'Paracetamol 500',
  };

  const lookup = (_module: string, id: string) => names[id] ?? null;

  it('builds list, detail, and edit trails from the url and record name', () => {
    expect(buildBreadcrumbs('/dashboard', lookup)).toEqual([
      { label: 'Dashboard', url: '/dashboard' },
    ]);

    expect(buildBreadcrumbs('/customers/list', lookup)).toEqual([
      { label: 'Dashboard', url: '/dashboard' },
      { label: 'Customers', url: '/customers' },
      { label: 'Customer List', url: '/customers/list' },
    ]);

    expect(buildBreadcrumbs('/customers/cus-1004', lookup)).toEqual([
      { label: 'Dashboard', url: '/dashboard' },
      { label: 'Customers', url: '/customers' },
      { label: 'Customer List', url: '/customers/list' },
      { label: 'Anil Deshmukh', url: '/customers/cus-1004' },
    ]);

    expect(buildBreadcrumbs('/medicines/med-pcm/edit', lookup)).toEqual([
      { label: 'Dashboard', url: '/dashboard' },
      { label: 'Medicines', url: '/medicines' },
      { label: 'Medicine List', url: '/medicines/list' },
      { label: 'Paracetamol 500', url: '/medicines/med-pcm' },
      { label: 'Edit', url: '/medicines/med-pcm/edit' },
    ]);
  });

  it('uses nav labels for inventory and placeholder pages', () => {
    expect(buildBreadcrumbs('/inventory/stock', lookup)).toEqual([
      { label: 'Dashboard', url: '/dashboard' },
      { label: 'Inventory', url: '/inventory' },
      { label: 'Stock List', url: '/inventory/stock' },
    ]);

    expect(buildBreadcrumbs('/sales', lookup)).toEqual([
      { label: 'Dashboard', url: '/dashboard' },
      { label: 'Sales', url: '/sales' },
    ]);
  });
});
