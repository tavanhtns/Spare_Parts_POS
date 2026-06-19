export interface Customer {
  customerId: string;
  tenantId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  taxId?: string;
  points: number;
  totalPurchase: number;
  purchaseCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
