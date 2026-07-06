import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface BankAccount {
  id: string;
  bank: string;
  accountNo: string;
  accountName: string;
}

export interface QRAccount {
  id: string;
  label: string;
  image: string;
}

export interface DiscountPreset {
  id: string;
  label: string;
  type: 'PERCENT' | 'AMOUNT';
  value: number;
}

interface SettingsState {
  currency: 'LAK' | 'THB' | 'USD';
  vatRate: number;
  vatEnabled: boolean;
  shopName: string;
  address: string;
  phone: string;
  email: string;
  openTime: string;
  closeTime: string;
  showOnReceipt: boolean;
  receiptFooter: string;
  receiptWidth: '56mm' | '80mm';
  shopLogo: string;
  receiptImage: string;
  // discount
  discountEnabled: boolean;
  discountMaxPercent: number;
  discountMaxAmount: number;
  discountRequireNote: boolean;
  discountPresets: DiscountPreset[];
  setDiscountSettings: (s: { discountEnabled: boolean; discountMaxPercent: number; discountMaxAmount: number; discountRequireNote: boolean; discountPresets: DiscountPreset[] }) => void;
  // payment methods
  paymentCash: boolean;
  paymentTransfer: boolean;
  paymentSplit: boolean;
  paymentQR: boolean;
  paymentCredit: boolean;
  bankAccounts: BankAccount[];
  qrAccounts: QRAccount[];
  setCurrency: (c: 'LAK' | 'THB' | 'USD') => void;
  setVat: (rate: number, enabled: boolean) => void;
  setShopName: (name: string) => void;
  setShopInfo: (info: { shopName: string; address: string; phone: string; email: string; openTime: string; closeTime: string; showOnReceipt: boolean; receiptFooter: string; receiptWidth: '56mm' | '80mm' }) => void;
  setShopLogo: (logo: string) => void;
  setReceiptImage: (img: string) => void;
  setPaymentMethods: (cash: boolean, transfer: boolean, split: boolean, qr: boolean, credit: boolean) => void;
  setBankAccounts: (accounts: BankAccount[]) => void;
  setQRAccounts: (accounts: QRAccount[]) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      currency: 'LAK',
      vatRate: 10,
      vatEnabled: false,
      shopName: 'Systory Spare Parts POS',
      address: '',
      phone: '',
      email: '',
      openTime: '08:00',
      closeTime: '20:00',
      showOnReceipt: true,
      receiptFooter: 'ຂໍຂອບໃຈທີ່ໃຊ້ບໍລິການ',
      receiptWidth: '80mm',
      shopLogo: '',
      receiptImage: '',
      discountEnabled: true,
      discountMaxPercent: 100,
      discountMaxAmount: 0,
      discountRequireNote: false,
      discountPresets: [
        { id: '1', label: '5%',       type: 'PERCENT', value: 5 },
        { id: '2', label: '10%',      type: 'PERCENT', value: 10 },
        { id: '3', label: '20%',      type: 'PERCENT', value: 20 },
        { id: '4', label: '50,000₭',  type: 'AMOUNT',  value: 50000 },
      ],
      setDiscountSettings: (s) => set(s),
      paymentCash: true,
      paymentTransfer: true,
      paymentSplit: true,
      paymentQR: false,
      paymentCredit: true,
      bankAccounts: [],
      qrAccounts: [],
      setCurrency: (currency) => set({ currency }),
      setVat: (vatRate, vatEnabled) => set({ vatRate, vatEnabled }),
      setShopName: (shopName) => set({ shopName }),
      setShopInfo: (info) => set(info),
      setShopLogo: (shopLogo) => set({ shopLogo }),
      setReceiptImage: (receiptImage) => set({ receiptImage }),
      setPaymentMethods: (paymentCash, paymentTransfer, paymentSplit, paymentQR, paymentCredit) =>
        set({ paymentCash, paymentTransfer, paymentSplit, paymentQR, paymentCredit }),
      setBankAccounts: (bankAccounts) => set({ bankAccounts }),
      setQRAccounts: (qrAccounts) => set({ qrAccounts }),
    }),
    {
      name: 'pos-settings',
      version: 4,
      migrate: (state: unknown, version: number) => {
        if (version < 2) {
          return { ...(state as object), bankAccounts: [] };
        }
        if (version < 3) {
          return { ...(state as object), paymentCredit: true };
        }
        if (version < 4) {
          return { ...(state as object), shopLogo: '', receiptImage: '' };
        }
        return state as object;
      },
    }
  )
);
