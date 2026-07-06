import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CustomerGender = 'male' | 'female' | 'company';
export type CustomerType = 'ບຸກຄົນ' | 'ນິຕິສັກ';
export type CustomerStatus = 'ACTIVE' | 'VIP' | 'NEW';

export interface Customer {
  id: string;
  code: string;
  name: string;
  gender: CustomerGender;
  type: CustomerType;
  phone: string;
  email?: string;
  location: string;
  district?: string;
  village?: string;
  points: number;
  totalPurchase: number;
  purchaseCount: number;
  createdAt: string;
  photo?: string;
  status: CustomerStatus;
}

export interface CustomerInput {
  name: string;
  phone: string;
  email?: string;
  gender: CustomerGender;
  type: CustomerType;
  location?: string;
  district?: string;
  village?: string;
  photo?: string;
}

const MOCK_CUSTOMERS: Customer[] = [
  { id: 'c1', code: 'CUS001', name: 'ທ. ສົມຈິດ ພົມມະ',    gender: 'male',   type: 'ບຸກຄົນ', phone: '020-5555-1111', email: 'somchit@mail.com', location: 'ວຽງຈັນ', district: 'ໄຊທານີ',  village: 'ບ້ານໂນນສະຫວ່າງ', points: 1200, totalPurchase: 4800000, purchaseCount: 12, createdAt: '2026-01-15', status: 'VIP'    },
  { id: 'c2', code: 'CUS002', name: 'ນ. ຄຳພູ ສີທັດ',       gender: 'female', type: 'ບຸກຄົນ', phone: '020-5555-2222', location: 'ວຽງຈັນ', district: 'ສີໂຄດຕະບອງ', village: 'ບ້ານຫາດດອກແກ້ວ', points: 350,  totalPurchase: 1400000, purchaseCount: 4,  createdAt: '2026-02-20', status: 'ACTIVE' },
  { id: 'c3', code: 'CUS003', name: 'ທ. ວິໄລ ລາດທະວົງ',   gender: 'male',   type: 'ບຸກຄົນ', phone: '020-5555-3333', location: 'ວຽງຈັນ', district: 'ຈັນທະບູລີ',  village: 'ບ້ານວັດຈັນ',       points: 800,  totalPurchase: 3200000, purchaseCount: 8,  createdAt: '2026-03-05', status: 'ACTIVE' },
  { id: 'c4', code: 'CUS004', name: 'ຫ້າງ ຊ່ຽວຊານຍົນ',    gender: 'company',type: 'ນິຕິສັກ', phone: '021-555-4444', email: 'auto@shop.la',    location: 'ວຽງຈັນ', district: 'ໄຊເສດຖາ',  village: 'ບ້ານໂພນໄຊ',       points: 5000, totalPurchase: 20000000,purchaseCount: 45, createdAt: '2025-11-01', status: 'VIP'    },
  { id: 'c5', code: 'CUS005', name: 'ນ. ບົວສີ ແກ້ວດາລາ',  gender: 'female', type: 'ບຸກຄົນ', phone: '020-5555-5555', location: 'ລົດທະນະລີ', district: 'ໄຊນະບູລີ', village: 'ບ້ານໜອງຄາຍ',     points: 0,    totalPurchase: 0,       purchaseCount: 0,  createdAt: '2026-06-20', status: 'NEW'    },
  { id: 'c6', code: 'CUS006', name: 'ທ. ອານຸ ສີສົມຄາ',    gender: 'male',   type: 'ບຸກຄົນ', phone: '020-5555-6666', location: 'ສະຫວັນນະເຂດ', district: 'ໄກສອນ',    village: 'ບ້ານໂນນສີທອງ',   points: 200,  totalPurchase: 800000,  purchaseCount: 2,  createdAt: '2026-05-10', status: 'ACTIVE' },
];

interface CustomersState {
  customers: Customer[];
  loading: boolean;
  fetch: () => Promise<void>;
  add: (data: CustomerInput) => Promise<Customer>;
  update: (id: string, data: CustomerInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useCustomersStore = create<CustomersState>()(
  persist(
    (set, get) => ({
      customers: MOCK_CUSTOMERS,
      loading: false,

      fetch: async () => {
        // mock — no network call
        if (get().customers.length === 0) set({ customers: MOCK_CUSTOMERS });
      },

      add: async (data) => {
        const id = crypto.randomUUID();
        const c: Customer = {
          id,
          code: `CUS${String(get().customers.length + 1).padStart(3, '0')}`,
          name: data.name,
          gender: data.gender,
          type: data.type,
          phone: data.phone,
          email: data.email || undefined,
          location: data.location ?? '',
          district: data.district ?? '',
          village: data.village ?? '',
          points: 0,
          totalPurchase: 0,
          purchaseCount: 0,
          createdAt: new Date().toISOString().slice(0, 10),
          photo: data.photo,
          status: 'NEW',
        };
        if (data.photo) localStorage.setItem(`cus_photo_${id}`, data.photo);
        set((st) => ({ customers: [c, ...st.customers] }));
        return c;
      },

      update: async (id, data) => {
        if (data.photo) localStorage.setItem(`cus_photo_${id}`, data.photo);
        set((st) => ({
          customers: st.customers.map((c) =>
            c.id === id ? { ...c, ...data, photo: data.photo ?? c.photo } : c
          ),
        }));
      },

      remove: async (id) => {
        set((st) => ({ customers: st.customers.filter((c) => c.id !== id) }));
      },
    }),
    { name: 'pos-customers' }
  )
);
