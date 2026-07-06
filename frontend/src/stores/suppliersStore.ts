import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Supplier {
  id: string;
  name: string;
  contact?: string;
  phone?: string;
  address?: string;
  note?: string;
}

export interface SupplierInput {
  name: string;
  contact?: string;
  phone?: string;
  address?: string;
  note?: string;
}

interface SuppliersState {
  suppliers: Supplier[];
  add: (data: SupplierInput) => Supplier;
  update: (id: string, data: SupplierInput) => void;
  remove: (id: string) => void;
}

const DEFAULT_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'ບໍລິສັດ ລາວໂມເຕີ',  phone: '020-5500-0001' },
  { id: 's2', name: 'ຮ້ານ ອາໄຫຼ່ສາກົນ',  phone: '020-2200-0002' },
  { id: 's3', name: 'Honda Parts Lao',    phone: '021-450-000'  },
];

export const useSuppliersStore = create<SuppliersState>()(
  persist(
    (set) => ({
      suppliers: DEFAULT_SUPPLIERS,
      add: (data) => {
        const s: Supplier = { id: `sup_${Date.now()}`, ...data, name: data.name.trim() };
        set((st) => ({ suppliers: [...st.suppliers, s] }));
        return s;
      },
      update: (id, data) =>
        set((st) => ({
          suppliers: st.suppliers.map((x) =>
            x.id === id ? { ...x, ...data, name: data.name.trim() } : x
          ),
        })),
      remove: (id) =>
        set((st) => ({ suppliers: st.suppliers.filter((x) => x.id !== id) })),
    }),
    { name: 'pos-suppliers' }
  )
);
