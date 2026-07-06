import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface GearType {
  id: string;
  label: string;
}

interface GearTypesState {
  gearTypes: GearType[];
  add: (label: string) => void;
  update: (id: string, label: string) => void;
  remove: (id: string) => void;
}

const DEFAULT_GEAR_TYPES: GearType[] = [
  { id: 'ມານວນ',       label: 'ມານວນ' },
  { id: 'ອັດຕະໂນມັດ', label: 'ອັດຕະໂນມັດ' },
  { id: 'CVT',         label: 'CVT' },
  { id: 'AT',          label: 'AT' },
  { id: 'MT',          label: 'MT' },
  { id: 'ທົ່ວໄປ',      label: 'ທົ່ວໄປ' },
];

export const useGearTypesStore = create<GearTypesState>()(
  persist(
    (set) => ({
      gearTypes: DEFAULT_GEAR_TYPES,
      add: (label) =>
        set((s) => ({
          gearTypes: [...s.gearTypes, { id: `gt_${Date.now()}`, label: label.trim() }],
        })),
      update: (id, label) =>
        set((s) => ({
          gearTypes: s.gearTypes.map((t) => (t.id === id ? { ...t, label: label.trim() } : t)),
        })),
      remove: (id) =>
        set((s) => ({ gearTypes: s.gearTypes.filter((t) => t.id !== id) })),
    }),
    { name: 'pos-gear-types' }
  )
);
