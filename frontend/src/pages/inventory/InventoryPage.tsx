import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, PackagePlus, Trash2, Pencil, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductForm } from './components/ProductForm';
import { StockInModal } from './components/StockInModal';
import { formatCurrency, formatNumber } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { getPartImage } from '@/lib/partImages';
import type { Product } from '@pos/shared';

const MOCK_PRODUCTS: (Product & { partsNumber?: string; spec?: string; yearRange?: string; vehicleType?: string })[] = [
  { sku: 'OIL-10W40',  tenantId: 't1', name: 'ນໍ້າມັນ 10W40 1L',       brand: 'Castrol',   categoryId: 'c1', categoryName: 'ນໍ້າມັນ',  unit: 'ຂວດ', barcode: '8850001234567', costPrice: 35000, salePrice: 50000, currentStock: 85,  minStock: 20, isActive: true, createdAt: '', updatedAt: '', partsNumber: 'CST-10W40-1L',  spec: '10W-40',    yearRange: '2010-2024', vehicleType: 'ລົດຈັກ',  compatibleModels: ['Honda', 'Yamaha'] },
  { sku: 'FLT-AIR-01', tenantId: 't1', name: 'ກ່ອງກອງອາກາດ',          brand: 'Uni-Filter', categoryId: 'c2', categoryName: 'ກ່ອງກອງ', unit: 'ອັນ',  barcode: '8850002345678', costPrice: 55000, salePrice: 80000, currentStock: 42,  minStock: 10, isActive: true, createdAt: '', updatedAt: '', partsNumber: 'UF-AIR-001',    spec: 'Standard',  yearRange: '2015-2023', vehicleType: 'ລົດຈັກ',  compatibleModels: ['Honda Wave'] },
  { sku: 'BRK-PAD-F',  tenantId: 't1', name: 'ຜ້າເບຣກໜ້າ',            brand: 'Brembo',     categoryId: 'c3', categoryName: 'ເບຣກ',    unit: 'ຊຸດ',  barcode: '8850003456789', costPrice: 85000, salePrice: 120000, currentStock: 2, minStock: 5,  isActive: true, createdAt: '', updatedAt: '', partsNumber: 'BRB-FPD-F01',   spec: '130x30mm',  yearRange: '2018-2024', vehicleType: 'ລົດໂຕ',   compatibleModels: ['Toyota Vios'] },
  { sku: 'SPK-NGK-01', tenantId: 't1', name: 'ຫົວທຽນ NGK B8ES',        brand: 'NGK',        categoryId: 'c4', categoryName: 'ຈູດໄຟ',   unit: 'ອັນ',  barcode: '8850004567890', costPrice: 18000, salePrice: 25000, currentStock: 150, minStock: 30, isActive: true, createdAt: '', updatedAt: '', partsNumber: 'NGK-B8ES',       spec: 'B8ES',      yearRange: '2005-2024', vehicleType: 'ລົດຈັກ',  compatibleModels: ['Honda', 'Yamaha', 'Suzuki'] },
  { sku: 'FLT-OIL-02', tenantId: 't1', name: 'ກ່ອງກອງນໍ້າມັນ Honda',  brand: 'Honda',      categoryId: 'c2', categoryName: 'ກ່ອງກອງ', unit: 'ອັນ',  barcode: '8850005678901', costPrice: 22000, salePrice: 35000, currentStock: 1,   minStock: 10, isActive: true, createdAt: '', updatedAt: '', partsNumber: '15400-KYJ-901', spec: 'OEM',       yearRange: '2012-2022', vehicleType: 'ລົດຈັກ',  compatibleModels: ['Honda PCX', 'Honda Click'] },
  { sku: 'BLT-FAN-02', tenantId: 't1', name: 'ສາຍພານ Fan',             brand: 'Gates',      categoryId: 'c5', categoryName: 'ສາຍພານ',  unit: 'ເສັ້ນ', barcode: '8850006789012', costPrice: 65000, salePrice: 95000, currentStock: 3,   minStock: 5,  isActive: true, createdAt: '', updatedAt: '', partsNumber: 'GT-FAN-7PK',    spec: '7PK-1180',  yearRange: '2014-2023', vehicleType: 'ລົດໃຫຍ່', compatibleModels: ['Toyota Hilux'] },
];

const CATEGORY_NAME: Record<string, string> = {
  c1: 'ນໍ້າມັນ', c2: 'ກ່ອງກອງ', c3: 'ເບຣກ', c4: 'ຈູດໄຟ',
  c5: 'ສາຍພານ', c6: 'ໄຟ', c7: 'ອື່ນໆ',
};

export default function InventoryPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [stockInOpen, setStockInOpen] = useState(false);
  const [stockInProduct, setStockInProduct] = useState<Product | null>(null);
  const { currency } = useSettingsStore();

  const categories = [
    { id: 'all', label: 'ທັງໝົດ' },
    ...Object.entries(CATEGORY_NAME).map(([id, label]) => ({ id, label })),
  ];

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCat === 'all' || p.categoryId === selectedCat;
    return matchSearch && matchCat;
  });

  const handleSave = (data: any) => {
    if (editProduct) {
      const compatibleModels = data.compatibleModels
        ? data.compatibleModels.split(',').map((s: string) => s.trim()).filter(Boolean)
        : undefined;
      setProducts(prev => prev.map(p => p.sku === editProduct.sku
        ? { ...p, ...data, compatibleModels, categoryName: CATEGORY_NAME[data.categoryId] ?? data.categoryId }
        : p
      ));
    } else {
      const newProduct: Product = {
        sku: data.sku,
        tenantId: 't1',
        name: data.name,
        brand: data.brand,
        categoryId: data.categoryId,
        categoryName: CATEGORY_NAME[data.categoryId] ?? data.categoryId,
        unit: data.unit,
        costPrice: data.costPrice,
        salePrice: data.salePrice,
        currentStock: data.currentStock ?? 0,
        minStock: data.minStock,
        barcode: data.barcode || undefined,
        compatibleModels: data.compatibleModels
          ? data.compatibleModels.split(',').map((s: string) => s.trim()).filter(Boolean)
          : undefined,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setProducts(prev => [newProduct, ...prev]);
    }
  };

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
          <Button variant="secondary" size="sm" onClick={() => { setStockInProduct(null); setStockInOpen(true); }}>
            <PackagePlus size={16} />
            ເພີ່ມສາງ
          </Button>
          <Button size="sm" onClick={() => { setEditProduct(null); setShowForm(true); }}>
            <Plus size={16} />
            ເພີ່ມສິນຄ້າ
          </Button>
        </div>
      </div>

      {/* Category filter chips */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
              selectedCat === cat.id
                ? 'bg-brand-700 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-brand-400 hover:text-brand-600'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>


      {/* Table */}
      <div className="card overflow-x-auto">
        <table className="text-sm" style={{ minWidth: '1700px', width: '100%' }}>
          <thead>
            <tr className="border-b border-brand-100 bg-brand-50/50">
              <th className="w-10 px-3 py-2.5"></th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ລະຫັດ</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">Parts No.</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">Barcode</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ຊື່ສິນຄ້າ</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ໝວດ</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ຍີ່ຫໍ້</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ລຸ້ນທີ່ໃຊ້ໄດ້</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">Spec</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ລັດປີ</th>
              <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ເກຍ</th>
              <th className="text-center text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ຫົວໜ່ວຍ</th>
              <th className="text-right text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ເຕືອນ</th>
              <th className="text-right text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ຄົງເຫຼືອ</th>
              <th className="text-right text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ລາຄາຊື້</th>
              <th className="text-right text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ລາຄາຂາຍ</th>
              <th className="text-right text-xs font-medium text-slate-500 px-3 py-2.5 whitespace-nowrap">ກຳໄລ</th>
              <th className="text-center text-xs font-medium text-slate-500 px-3 py-2.5 sticky right-0 bg-brand-50/50 whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={17}><EmptyState title="ບໍ່ພົບສິນຄ້າ" description="ລອງຄົ້ນຫາດ້ວຍຄຳອື່ນ" /></td></tr>
            ) : (
              filtered.map((p: any) => {
                const profit = p.salePrice - p.costPrice;
                const stockStatus = p.currentStock === 0 ? 'danger' : p.currentStock <= p.minStock ? 'warning' : 'success';
                const stockLabel  = p.currentStock === 0 ? 'ໝົດ' : p.currentStock <= p.minStock ? 'ໃກ້ໝົດ' : 'ປົກກະຕິ';
                return (
                  <tr key={p.sku} onClick={() => navigate(`/inventory/${p.sku}`)} className="group border-b border-brand-50 hover:bg-brand-50/50 transition-colors cursor-pointer">
                    <td className="px-3 py-2">
                      <div className="w-9 h-9 rounded-lg bg-brand-50 overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {getPartImage(p.sku)}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs font-mono text-brand-700 whitespace-nowrap">{p.sku}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-500 whitespace-nowrap">{p.partsNumber || '—'}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-400 whitespace-nowrap font-mono">{p.barcode || '—'}</td>
                    <td className="px-3 py-2.5 text-xs font-medium text-slate-700 whitespace-nowrap">{p.name}</td>
                    <td className="px-3 py-2.5"><Badge>{p.categoryName ?? p.categoryId}</Badge></td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{p.brand}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-400 truncate max-w-[120px]">{p.compatibleModels?.join(', ') || '—'}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600 whitespace-nowrap">{p.spec || '—'}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-400 whitespace-nowrap">{p.yearRange || '—'}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-500 whitespace-nowrap">{p.vehicleType || '—'}</td>
                    <td className="px-3 py-2.5 text-center text-xs text-slate-500">{p.unit}</td>
                    <td className="px-3 py-2.5 text-right text-xs text-slate-400">{p.minStock}</td>
                    <td className="px-3 py-2.5 text-right">
                      <span className={`text-xs font-semibold ${p.currentStock <= p.minStock ? 'text-red-600' : 'text-slate-700'}`}>
                        {formatNumber(p.currentStock)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs text-slate-500 whitespace-nowrap">{formatCurrency(p.costPrice, currency)}</td>
                    <td className="px-3 py-2.5 text-right text-xs font-medium text-brand-700 whitespace-nowrap">{formatCurrency(p.salePrice, currency)}</td>
                    <td className="px-3 py-2.5 text-right text-xs font-semibold text-emerald-600 whitespace-nowrap">{formatCurrency(profit, currency)}</td>
                    <td className="px-3 py-2.5 sticky right-0 bg-white group-hover:bg-brand-50/50">
                      <div className="flex items-center justify-end gap-1">
<button onClick={e => { e.stopPropagation(); navigate(`/inventory/${p.sku}`); }}
                          title="ເບິ່ງລາຍລະອຽດ"
                          className="p-1 rounded-lg text-slate-300 hover:text-blue-500 hover:bg-blue-50 transition-colors">
                          <Eye size={12} />
                        </button>
                        <button onClick={e => { e.stopPropagation(); setEditProduct(p); setShowForm(true); }}
                          title="ແກ້ໄຂ"
                          className="p-1 rounded-lg text-slate-300 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                          <Pencil size={12} />
                        </button>
                        <button onClick={e => { e.stopPropagation(); setDeleting(p); }}
                          title="ລົບ"
                          className="p-1 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        {filtered.length > 0 && (
          <div className="px-3 py-2 border-t border-brand-50 text-xs text-slate-400">
            ສະແດງ {filtered.length} ລາຍການ
          </div>
        )}
      </div>

      <ProductForm
        open={showForm}
        onClose={() => setShowForm(false)}
        product={editProduct}
        onSave={handleSave}
      />

      <StockInModal
        open={stockInOpen}
        onClose={() => setStockInOpen(false)}
        product={stockInProduct}
        products={products}
        onConfirm={(sku, qty) =>
          setProducts(prev => prev.map(p => p.sku === sku ? { ...p, currentStock: p.currentStock + qty } : p))
        }
      />
{deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-800">ຢືນຢັນການລົບ</h3>
            <p className="text-sm text-slate-500">
              ທ່ານຕ້ອງການລົບ <span className="font-semibold text-slate-700">{deleting.name}</span> ອອກຈາກລະບົບ?
            </p>
            <div className="flex justify-end gap-3 pt-1">
              <button onClick={() => setDeleting(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                ຍົກເລີກ
              </button>
              <button onClick={() => {
                setProducts(prev => prev.filter(p => p.sku !== deleting.sku));
                toast.success('ລົບສິນຄ້າສຳເລັດ');
                setDeleting(null);
              }}
                className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors">
                ລົບ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
