import type { PaymentMethod, SaleStatus } from './common';

export interface SaleItem {
  sku: string;
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  discount: number;
  discountType: 'PERCENT' | 'AMOUNT';
  lineTotal: number;
}

export interface Sale {
  saleId: string;
  tenantId: string;
  saleNo: string;
  status: SaleStatus;
  customerId?: string;
  customerName?: string;
  items: SaleItem[];
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  vatRate: number;
  total: number;
  paymentMethod: PaymentMethod;
  paidAmount: number;
  changeAmount: number;
  note?: string;
  cashierId: string;
  cashierName: string;
  receiptUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem extends SaleItem {
  imageUrl?: string;
  maxStock: number;
}
