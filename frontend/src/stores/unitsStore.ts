import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Unit { id: string; label: string; }

interface UnitsState {
  units: Unit[];
  add: (label: string) => void;
  update: (id: string, label: string) => void;
  remove: (id: string) => void;
}

const DEFAULT_UNITS: Unit[] = [
  { id: 'ອັນ',   label: 'ອັນ' },
  { id: 'ຊຸດ',   label: 'ຊຸດ' },
  { id: 'ຂວດ',  label: 'ຂວດ' },
  { id: 'ເສັ້ນ', label: 'ເສັ້ນ' },
  { id: 'ກ່ອງ',  label: 'ກ່ອງ' },
  { id: 'ລິດ',   label: 'ລິດ' },
  { id: 'ກິໂລ',  label: 'ກິໂລ' },
];

export const useUnitsStore = create<UnitsState>()(
  persist(
    (set) => ({
      units: DEFAULT_UNITS,
      add: (label) =>
        set((s) => ({ units: [...s.units, { id: `unit_${Date.now()}`, label: label.trim() }] })),
      update: (id, label) =>
        set((s) => ({ units: s.units.map((u) => (u.id === id ? { ...u, label: label.trim() } : u)) })),
      remove: (id) =>
        set((s) => ({ units: s.units.filter((u) => u.id !== id) })),
    }),
    { name: 'pos-units' }
  )
);
