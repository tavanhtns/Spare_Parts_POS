import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BankAccount {
  id: string;
  bank: string;
  accountNo: string;
  accountName: string;
}

interface SettingsState {
  currency: 'LAK' | 'THB' | 'USD';
  vatRate: number;
  vatEnabled: boolean;
  shopName: string;
  // payment methods
  paymentCash: boolean;
  paymentTransfer: boolean;
  paymentSplit: boolean;
  bankAccounts: BankAccount[];
  setCurrency: (c: 'LAK' | 'THB' | 'USD') => void;
  setVat: (rate: number, enabled: boolean) => void;
  setShopName: (name: string) => void;
  setPaymentMethods: (cash: boolean, transfer: boolean, split: boolean) => void;
  setBankAccounts: (accounts: BankAccount[]) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      currency: 'LAK',
      vatRate: 10,
      vatEnabled: false,
      shopName: 'Spare Parts POS',
      paymentCash: true,
      paymentTransfer: true,
      paymentSplit: true,
      bankAccounts: [
        { id: '1', bank: 'BCEL', accountNo: '010-1-12345-6', accountName: 'ຮ້ານ Spare Parts' },
        { id: '2', bank: 'LDB',  accountNo: '020-3-67890-1', accountName: 'ຮ້ານ Spare Parts' },
      ],
      setCurrency: (currency) => set({ currency }),
      setVat: (vatRate, vatEnabled) => set({ vatRate, vatEnabled }),
      setShopName: (shopName) => set({ shopName }),
      setPaymentMethods: (paymentCash, paymentTransfer, paymentSplit) =>
        set({ paymentCash, paymentTransfer, paymentSplit }),
      setBankAccounts: (bankAccounts) => set({ bankAccounts }),
    }),
    { name: 'pos-settings' }
  )
);
