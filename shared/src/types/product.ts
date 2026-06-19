export interface Category {
  categoryId: string;
  tenantId: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  sku: string;
  tenantId: string;
  name: string;
  nameEn?: string;
  categoryId: string;
  categoryName?: string;
  brand: string;
  unit: string;
  barcode?: string;
  compatibleModels?: string[];
  costPrice: number;
  salePrice: number;
  imageUrl?: string;
  minStock: number;
  currentStock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  tenantId: string;
  sku: string;
  productName: string;
  type: 'IN' | 'OUT' | 'ADJUST' | 'TRANSFER';
  qty: number;
  beforeQty: number;
  afterQty: number;
  note?: string;
  referenceId?: string;
  userId: string;
  createdAt: string;
}
