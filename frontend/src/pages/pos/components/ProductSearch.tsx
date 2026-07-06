import { useState } from 'react';
import { Search, Scan } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { useCartStore } from '@/stores/cartStore';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { getPartImage } from '@/lib/partImages';
import type { CartItem } from '@pos/shared';

type Product = CartItem & { category: string };

const MOCK_PRODUCTS: Product[] = [
  { sku: 'OIL-10W40',   name: 'ນໍ້າມັນ 10W40 1L',         unit: 'ຂວດ',  qty: 1, unitPrice:  50000, discount: 0, discountType: 'AMOUNT', lineTotal:  50000, maxStock: 100, imageUrl: '', category: 'ນໍ້າມັນ' },
  { sku: 'FLT-AIR-01',  name: 'ກ່ອງກອງອາກາດ',             unit: 'ອັນ',   qty: 1, unitPrice:  80000, discount: 0, discountType: 'AMOUNT', lineTotal:  80000, maxStock:  50, imageUrl: '', category: 'ກ່ອງກອງ' },
  { sku: 'BRK-PAD-F',   name: 'ຜ້າເບຣກໜ້າ',               unit: 'ຊຸດ',  qty: 1, unitPrice: 120000, discount: 0, discountType: 'AMOUNT', lineTotal: 120000, maxStock:  30, imageUrl: '', category: 'ເບຣກ' },
  { sku: 'SPK-NGK-01',  name: 'ຫົວທຽນ NGK B8ES',           unit: 'ອັນ',   qty: 1, unitPrice:  25000, discount: 0, discountType: 'AMOUNT', lineTotal:  25000, maxStock: 200, imageUrl: '', category: 'ຈູດໄຟ' },
  { sku: 'FLT-OIL-02',  name: 'ກ່ອງກອງນໍ້າມັນ Honda',     unit: 'ອັນ',   qty: 1, unitPrice:  35000, discount: 0, discountType: 'AMOUNT', lineTotal:  35000, maxStock:  80, imageUrl: '', category: 'ກ່ອງກອງ' },
  { sku: 'BLT-FAN-02',  name: 'ສາຍພານ Fan',                unit: 'ເສັ້ນ', qty: 1, unitPrice:  95000, discount: 0, discountType: 'AMOUNT', lineTotal:  95000, maxStock:  20, imageUrl: '', category: 'ເກຍ' },
  { sku: 'CLT-DISC-01', name: 'ຄລັດສ໌ຈານ',                unit: 'ຊຸດ',  qty: 1, unitPrice: 180000, discount: 0, discountType: 'AMOUNT', lineTotal: 180000, maxStock:  15, imageUrl: '', category: 'ເກຍ' },
  { sku: 'RAD-CAP-01',  name: 'ຝາຣາດຽເຕີ',                unit: 'ອັນ',   qty: 1, unitPrice:  45000, discount: 0, discountType: 'AMOUNT', lineTotal:  45000, maxStock:  40, imageUrl: '', category: 'ເກຍ' },
  { sku: 'CAM-CHN-01',  name: 'ໂຊ່ Cam',                   unit: 'ເສັ້ນ', qty: 1, unitPrice: 220000, discount: 0, discountType: 'AMOUNT', lineTotal: 220000, maxStock:  10, imageUrl: '', category: 'ເກຍ' },
  { sku: 'TRM-BLTZ',    name: 'ທໍ່ໄອເສຍ Blitz',            unit: 'ອັນ',   qty: 1, unitPrice: 350000, discount: 0, discountType: 'AMOUNT', lineTotal: 350000, maxStock:   8, imageUrl: '', category: 'ເກຍ' },
];

const CATEGORIES = ['ທັງໝົດ', 'ນໍ້າມັນ', 'ກ່ອງກອງ', 'ເບຣກ', 'ຈູດໄຟ', 'ເກຍ'];

export function ProductSearch() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('ທັງໝົດ');
  const addItem = useCartStore((s) => s.addItem);
  const { currency } = useSettingsStore();

  const filtered = MOCK_PRODUCTS.filter((p) => {
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'ທັງໝົດ' || p.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="mb-3 flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="ຄົ້ນຫາຊື່, ລະຫັດ, ບາໂຄດ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>
        <button className="btn-secondary px-3 min-h-[44px]" title="Scan barcode">
          <Scan size={18} />
        </button>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3 scrollbar-none">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              activeCategory === c
                ? 'bg-brand-700 text-white'
                : 'bg-white border border-brand-200 text-brand-700 hover:bg-brand-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
          {filtered.map((product) => (
            <button
              key={product.sku}
              onClick={() => addItem(product)}
              className="card p-3 text-left hover:border-brand-500 hover:shadow-md active:scale-95 transition-all duration-150"
            >
              <div className="w-full aspect-square bg-brand-50 rounded-xl mb-2 flex items-center justify-center overflow-hidden">
                {getPartImage(product.sku)}
              </div>
              <p className="text-xs font-medium text-slate-700 leading-tight line-clamp-2 mb-1">
                {product.name}
              </p>
              <p className="text-xs text-slate-400 mb-1">{product.sku}</p>
              <p className="text-sm font-bold text-brand-700">
                {formatCurrency(product.unitPrice, currency)}
              </p>
              <p className="text-xs text-slate-400">ສາງ: {product.maxStock}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
