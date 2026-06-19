export type Role = 'OWNER' | 'MANAGER' | 'CASHIER' | 'STOCK';

export type Currency = 'LAK' | 'THB' | 'USD';

export type PaymentMethod = 'CASH' | 'TRANSFER' | 'QR' | 'CARD';

export type StockMovementType = 'IN' | 'OUT' | 'ADJUST' | 'TRANSFER';

export type PurchaseOrderStatus = 'DRAFT' | 'ORDERED' | 'PARTIAL' | 'RECEIVED' | 'CANCELLED';

export type SaleStatus = 'COMPLETED' | 'VOIDED' | 'HELD';

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor?: string;
  total?: number;
}
