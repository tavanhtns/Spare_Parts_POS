export interface DailySummary {
  date: string;
  totalSales: number;
  totalAmount: number;
  totalCost: number;
  grossProfit: number;
  avgSaleAmount: number;
  topProducts: Array<{ sku: string; name: string; qty: number; amount: number }>;
}

export interface SalesSummary {
  from: string;
  to: string;
  totalSales: number;
  totalAmount: number;
  totalCost: number;
  grossProfit: number;
  byDay: Array<{ date: string; amount: number; count: number }>;
  byCategory: Array<{ categoryId: string; name: string; amount: number; qty: number }>;
  byPaymentMethod: Array<{ method: string; amount: number; count: number }>;
}
