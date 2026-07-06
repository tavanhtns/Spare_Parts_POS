import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Category {
  id: string;
  label: string;
}

interface CategoriesState {
  categories: Category[];
  add: (label: string) => void;
  update: (id: string, label: string) => void;
  remove: (id: string) => void;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'c1', label: 'ນໍ້າມັນ' },
  { id: 'c2', label: 'ກ່ອງກອງ' },
  { id: 'c3', label: 'ເບຣກ' },
  { id: 'c4', label: 'ຈູດໄຟ' },
  { id: 'c5', label: 'ສາຍພານ' },
  { id: 'c6', label: 'ໄຟ' },
  { id: 'c7', label: 'ອື່ນໆ' },
];

export const useCategoriesStore = create<CategoriesState>()(
  persist(
    (set) => ({
      categories: DEFAULT_CATEGORIES,
      add: (label) =>
        set((s) => ({
          categories: [...s.categories, { id: `cat_${Date.now()}`, label: label.trim() }],
        })),
      update: (id, label) =>
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? { ...c, label: label.trim() } : c)),
        })),
      remove: (id) =>
        set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),
    }),
    { name: 'pos-categories' }
  )
);
