import { NAV_ITEMS } from '../../../core/navigation/nav-items';
import { BreadcrumbItem } from './breadcrumb.model';

const LIST_SEGMENT: Record<string, string> = {
  customers: 'list',
  medicines: 'list',
  suppliers: 'list',
};

const ADD_LABEL: Record<string, string> = {
  customers: 'Add Customer',
  medicines: 'Add Medicine',
  suppliers: 'Add Supplier',
};

const RESERVED: Record<string, ReadonlySet<string>> = {
  customers: new Set(['list', 'add']),
  medicines: new Set(['list', 'add', 'categories', 'companies']),
  suppliers: new Set(['list', 'add', 'payments']),
};

export function buildBreadcrumbs(
  url: string,
  recordName: (module: string, id: string) => string | null,
): BreadcrumbItem[] {
  const path = url.split('?')[0]?.split('#')[0] ?? '';
  const parts = path.split('/').filter(Boolean);
  const items: BreadcrumbItem[] = [{ label: 'Dashboard', url: '/dashboard' }];

  if (parts.length === 0 || parts[0] === 'dashboard') {
    return items;
  }

  const module = NAV_ITEMS.find((item) => item.path === parts[0]);
  if (!module) {
    return items;
  }

  items.push({ label: module.label, url: `/${module.path}` });

  const childPath = parts[1];
  if (!childPath) {
    return items;
  }

  const child = module.children?.find((item) => item.path === childPath);
  if (child) {
    items.push({ label: child.label, url: `/${module.path}/${child.path}` });
    return items;
  }

  const listPath = LIST_SEGMENT[module.path];
  const reserved = RESERVED[module.path];
  if (!listPath || !reserved) {
    return items;
  }

  const list = module.children?.find((item) => item.path === listPath);
  if (list) {
    items.push({ label: list.label, url: `/${module.path}/${list.path}` });
  }

  if (childPath === 'add') {
    items.push({ label: ADD_LABEL[module.path] ?? 'Add', url: `/${module.path}/add` });
    return items;
  }

  if (reserved.has(childPath)) {
    return items;
  }

  const name = recordName(module.path, childPath) ?? childPath;
  items.push({ label: name, url: `/${module.path}/${childPath}` });

  if (parts[2] === 'edit') {
    items.push({ label: 'Edit', url: `/${module.path}/${childPath}/edit` });
  }

  return items;
}
