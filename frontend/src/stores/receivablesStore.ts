import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ReceivableStatus = 'pending' | 'overdue' | 'paid';

export interface ReceivablePart {
  id: string;
  name: string;
  sku?: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface ReceivableService {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface Receivable {
  id: string;
  saleId: string;
  invoiceNo: string;
  customerName: string;
  phone: string;
  description: string;
  originalAmount?: number;
  discount?: number;
  amount: number;
  dueDate: string;
  status: ReceivableStatus;
  paidAmount?: number;
  note?: string;
  createdAt: string;
  paidAt?: string;
  spareParts?: ReceivablePart[];
  services?: ReceivableService[];
}

interface ReceivablesState {
  items: Receivable[];
  add: (item: Receivable) => void;
  markPaid: (id: string, paidAt: string, paidAmount?: number) => void;
  remove: (id: string) => void;
  refreshOverdue: () => void;
}

export const useReceivablesStore = create<ReceivablesState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) => set((s) => ({ items: [item, ...s.items] })),
      markPaid: (id, paidAt, paidAmount) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id ? { ...i, status: 'paid', paidAt, ...(paidAmount !== undefined && { paidAmount }) } : i
          ),
        })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      refreshOverdue: () => {
        const today = new Date().toISOString().slice(0, 10);
        set((s) => ({
          items: s.items.map((i) =>
            i.status === 'pending' && i.dueDate < today
              ? { ...i, status: 'overdue' }
              : i
          ),
        }));
      },
    }),
    { name: 'pos-receivables' }
  )
);
