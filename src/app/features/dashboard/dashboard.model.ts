import { StatusTone } from '../../shared/models/status-tone';

export interface DashboardStat {
  id: string;
  label: string;
  value: string;
  hint: string;
  icon: string;
  tone: StatusTone;
}

export interface SalesPoint {
  label: string;
  amount: number;
}

export interface DashboardSale {
  id: string;
  invoiceNo: string;
  customer: string;
  itemCount: number;
  total: string;
  status: string;
  tone: StatusTone;
}

export interface DashboardPurchase {
  id: string;
  orderNo: string;
  supplier: string;
  itemCount: number;
  total: string;
  status: string;
  tone: StatusTone;
}

export interface LowStockItem {
  id: string;
  medicine: string;
  strength: string;
  onHand: number;
  reorderAt: number;
}

export interface ExpiringItem {
  id: string;
  medicine: string;
  strength: string;
  batch: string;
  expiresOn: string;
  daysLeft: number;
  tone: StatusTone;
}

export interface DashboardOverview {
  stats: DashboardStat[];
  salesTrend: SalesPoint[];
  sales: DashboardSale[];
  purchases: DashboardPurchase[];
  lowStock: LowStockItem[];
  expiring: ExpiringItem[];
}
