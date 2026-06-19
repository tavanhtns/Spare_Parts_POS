import type { Role } from './common';

export interface User {
  userId: string;
  tenantId: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TenantSettings {
  tenantId: string;
  shopName: string;
  shopNameEn?: string;
  logoUrl?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  currency: 'LAK' | 'THB' | 'USD';
  vatRate: number;
  vatEnabled: boolean;
  receiptTemplate: 'THERMAL' | 'A4';
  receiptFooter?: string;
  updatedAt: string;
}
