import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SalePayment = 'CASH' | 'TRANSFER' | 'QR' | 'SPLIT' | 'CREDIT';
export type SaleStatus = 'paid' | 'pending' | 'overdue' | 'voided' | 'refunded';

export interface SaleItem {
  name: string;
  qty: number;
  price: number;
}

export interface Sale {
  id: string;
  invoiceNo: string;
  date: string;
  time: string;
  customer: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  payment: SalePayment;
  status: SaleStatus;
  cashier: string;
}

interface SalesState {
  sales: Sale[];
  addSale: (sale: Sale) => void;
  updateStatus: (id: string, status: SaleStatus) => void;
  removeSale: (id: string) => void;
}

export const useSalesStore = create<SalesState>()(
  persist(
    (set) => ({
      sales: [],
      addSale: (sale) => set((s) => ({ sales: [sale, ...s.sales] })),
      updateStatus: (id, status) =>
        set((s) => ({ sales: s.sales.map((x) => (x.id === id ? { ...x, status } : x)) })),
      removeSale: (id) =>
        set((s) => ({ sales: s.sales.filter((x) => x.id !== id) })),
    }),
    { name: 'pos-sales' }
  )
);
