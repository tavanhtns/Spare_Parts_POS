import { useState } from 'react';
import { Plus, Search, Filter, Package } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductForm } from './components/ProductForm';
import { StockMovementModal } from './components/StockMovementModal';
import { formatCurrency, formatNumber } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import type { Product } from '@pos/shared';

const MOCK_PRODUCTS: Product[] = [
  { sku: 'OIL-10W40', tenantId: 't1', name: 'ນໍ້າມັນ 10W40 1L', brand: 'Castrol', categoryId: 'c1', categoryName: 'ນໍ້າມັນ', unit: 'ຂວດ', costPrice: 35000, salePrice: 50000, currentStock: 85, minStock: 20, isActive: true, createdAt: '', updatedAt: '' },
  { sku: 'FLT-AIR-01', tenantId: 't1', name: 'ກ່ອງກອງອາກາດ', brand: 'Uni-Filter', categoryId: 'c2', categoryName: 'ກ່ອງກອງ', unit: 'ອັນ', costPrice: 55000, salePrice: 80000, currentStock: 42, minStock: 10, isActive: true, createdAt: '', updatedAt: '' },
  { sku: 'BRK-PAD-F', tenantId: 't1', name: 'ຜ້າເບຣກໜ້າ', brand: 'Brembo', categoryId: 'c3', categoryName: 'ເບຣກ', unit: 'ຊຸດ', costPrice: 85000, salePrice: 120000, currentStock: 2, minStock: 5, isActive: true, createdAt: '', updatedAt: '' },
  { sku: 'SPK-NGK-01', tenantId: 't1', name: 'ຫົວທຽນ NGK B8ES', brand: 'NGK', categoryId: 'c4', categoryName: 'ຈູດໄຟ', unit: 'ອັນ', costPrice: 18000, salePrice: 25000, currentStock: 150, minStock: 30, isActive: true, createdAt: '', updatedAt: '' },
  { sku: 'FLT-OIL-02', tenantId: 't1', name: 'ກ່ອງກອງນໍ້າມັນ Honda', brand: 'Honda', categoryId: 'c2', categoryName: 'ກ່ອງກອງ', unit: 'ອັນ', costPrice: 22000, salePrice: 35000, currentStock: 1, minStock: 10, isActive: true, createdAt: '', updatedAt: '' },
  { sku: 'BLT-FAN-02', tenantId: 't1', name: 'ສາຍພານ Fan', brand: 'Gates', categoryId: 'c5', categoryName: 'ສາຍພານ', unit: 'ເສັ້ນ', costPrice: 65000, salePrice: 95000, currentStock: 3, minStock: 5, isActive: true, createdAt: '', updatedAt: '' },
];

export default function InventoryPage() {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [stockProduct, setStockProduct] = useState<Product | null>(null);
  const { currency } = useSettingsStore();

  const filtered = MOCK_PRODUCTS.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="ຄົ້ນຫາ SKU, ຊື່, ຍີ່ຫໍ້..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <Filter size={16} />
            ຕົວກອງ
          </Button>
          <Button size="sm" onClick={() => { setEditProduct(null); setShowForm(true); }}>
            <Plus size={16} />
            ເພີ່ມສິນຄ້າ
          </Button>
        </div>
      </div>

      {/* Summary badges */}
      <div className="flex gap-2 flex-wrap">
        <Badge variant="default">ທັງໝົດ: {MOCK_PRODUCTS.length}</Badge>
        <Badge variant="danger">ໃກ້ໝົດ: {MOCK_PRODUCTS.filter(p => p.currentStock <= p.minStock).length}</Badge>
        <Badge variant="warning">ໝົດ: {MOCK_PRODUCTS.filter(p => p.currentStock === 0).length}</Badge>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-100">
              <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">SKU</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ຊື່ສິນຄ້າ</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ໝວດ</th>
              <th className="text-right text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ລາຄາ</th>
              <th className="text-right text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ສາງ</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ສະຖານະ</th>
              <th className="text-center text-xs font-medium text-slate-500 p-3">ຈັດການ</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState title="ບໍ່ພົບສິນຄ້າ" description="ລອງຄົ້ນຫາດ້ວຍຄຳອື່ນ" />
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.sku} className="border-b border-brand-50 hover:bg-brand-50/50 transition-colors">
                  <td className="p-3 text-xs font-mono text-brand-700">{p.sku}</td>
                  <td className="p-3">
                    <p className="font-medium text-slate-700">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.brand}</p>
                  </td>
                  <td className="p-3">
                    <Badge>{p.categoryName ?? p.categoryId}</Badge>
                  </td>
                  <td className="p-3 text-right">
                    <p className="font-medium text-brand-700">{formatCurrency(p.salePrice, currency)}</p>
                    <p className="text-xs text-slate-400">{formatCurrency(p.costPrice, currency)}</p>
                  </td>
                  <td className="p-3 text-right">
                    <p className={`font-semibold ${p.currentStock <= p.minStock ? 'text-red-600' : 'text-slate-700'}`}>
                      {formatNumber(p.currentStock)}
                    </p>
                    <p className="text-xs text-slate-400">{p.unit}</p>
                  </td>
                  <td className="p-3">
                    <Badge variant={p.currentStock === 0 ? 'danger' : p.currentStock <= p.minStock ? 'warning' : 'success'}>
                      {p.currentStock === 0 ? 'ໝົດ' : p.currentStock <= p.minStock ? 'ໃກ້ໝົດ' : 'ປົກກະຕິ'}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => setStockProduct(p)}
                        className="text-xs text-brand-500 hover:text-brand-700 hover:bg-brand-50 px-2 py-1 rounded-lg transition-colors"
                      >
                        ຍ້າຍສາງ
                      </button>
                      <button
                        onClick={() => { setEditProduct(p); setShowForm(true); }}
                        className="text-xs text-slate-500 hover:text-slate-700 hover:bg-brand-50 px-2 py-1 rounded-lg transition-colors"
                      >
                        ແກ້ໄຂ
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ProductForm
        open={showForm}
        onClose={() => setShowForm(false)}
        product={editProduct}
      />
      <StockMovementModal
        open={!!stockProduct}
        onClose={() => setStockProduct(null)}
        product={stockProduct}
      />
    </div>
  );
}
