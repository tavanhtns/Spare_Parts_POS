import { create } from 'zustand';
import type { CartItem, PaymentMethod } from '@pos/shared';

interface CartState {
  items: CartItem[];
  customerId: string | null;
  customerName: string | null;
  discountAmount: number;
  discountType: 'PERCENT' | 'AMOUNT';
  paymentMethod: PaymentMethod;
  note: string;
  addItem: (item: CartItem) => void;
  updateQty: (sku: string, qty: number) => void;
  removeItem: (sku: string) => void;
  setDiscount: (amount: number, type: 'PERCENT' | 'AMOUNT') => void;
  setCustomer: (id: string | null, name: string | null) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setNote: (note: string) => void;
  clear: () => void;
}

const initialState = {
  items: [] as CartItem[],
  customerId: null,
  customerName: null,
  discountAmount: 0,
  discountType: 'AMOUNT' as const,
  paymentMethod: 'CASH' as PaymentMethod,
  note: '',
};

export const useCartStore = create<CartState>((set) => ({
  ...initialState,

  addItem: (newItem) =>
    set((s) => {
      const existing = s.items.find((i) => i.sku === newItem.sku);
      if (existing) {
        return {
          items: s.items.map((i) =>
            i.sku === newItem.sku
              ? { ...i, qty: Math.min(i.qty + 1, i.maxStock) }
              : i
          ),
        };
      }
      return { items: [...s.items, { ...newItem, qty: 1 }] };
    }),

  updateQty: (sku, qty) =>
    set((s) => ({
      items: qty <= 0
        ? s.items.filter((i) => i.sku !== sku)
        : s.items.map((i) => (i.sku === sku ? { ...i, qty } : i)),
    })),

  removeItem: (sku) =>
    set((s) => ({ items: s.items.filter((i) => i.sku !== sku) })),

  setDiscount: (amount, type) =>
    set({ discountAmount: amount, discountType: type }),

  setCustomer: (id, name) =>
    set({ customerId: id, customerName: name }),

  setPaymentMethod: (method) => set({ paymentMethod: method }),

  setNote: (note) => set({ note }),

  clear: () => set(initialState),
}));
