import type { PurchaseOrderStatus } from './common';

export interface Supplier {
  supplierId: string;
  tenantId: string;
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  address?: string;
  taxId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderItem {
  sku: string;
  name: string;
  unit: string;
  orderedQty: number;
  receivedQty: number;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseOrder {
  poId: string;
  poNo: string;
  tenantId: string;
  supplierId: string;
  supplierName: string;
  status: PurchaseOrderStatus;
  items: PurchaseOrderItem[];
  subtotal: number;
  vatAmount: number;
  total: number;
  note?: string;
  expectedDate?: string;
  receivedDate?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}
