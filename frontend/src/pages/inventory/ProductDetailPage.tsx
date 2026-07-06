import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Pencil, PackagePlus, Tag, Boxes,
  BarChart3, Barcode, Wrench, Car, CalendarRange, Hash,
  ShoppingCart, Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { getPartImage } from '@/lib/partImages';
import { formatCurrency, formatNumber } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { ProductForm } from './components/ProductForm';
import { StockInModal } from './components/StockInModal';

type Product = {
  sku: string; name: string; brand: string; categoryId: string; categoryName?: string;
  unit: string; barcode?: string; costPrice: number; salePrice: number;
  currentStock: number; minStock: number; isActive: boolean;
  partsNumber?: string; spec?: string; yearRange?: string; vehicleType?: string;
  compatibleModels?: string[];
};

const MOCK_PRODUCTS: Product[] = [
  { sku: 'OIL-10W40',  name: 'ນໍ້າມັນ 10W40 1L',       brand: 'Castrol',    categoryId: 'c1', categoryName: 'ນໍ້າມັນ',  unit: 'ຂວດ',  barcode: '8850001234567', costPrice: 35000,  salePrice: 50000,  currentStock: 85,  minStock: 20, isActive: true, partsNumber: 'CST-10W40-1L',  spec: '10W-40',    yearRange: '2010-2024', vehicleType: 'ລົດຈັກ',  compatibleModels: ['Honda', 'Yamaha'] },
  { sku: 'FLT-AIR-01', name: 'ກ່ອງກອງອາກາດ',          brand: 'Uni-Filter',  categoryId: 'c2', categoryName: 'ກ່ອງກອງ', unit: 'ອັນ',   barcode: '8850002345678', costPrice: 55000,  salePrice: 80000,  currentStock: 42,  minStock: 10, isActive: true, partsNumber: 'UF-AIR-001',    spec: 'Standard',  yearRange: '2015-2023', vehicleType: 'ລົດຈັກ',  compatibleModels: ['Honda Wave'] },
  { sku: 'BRK-PAD-F',  name: 'ຜ້າເບຣກໜ້າ',            brand: 'Brembo',      categoryId: 'c3', categoryName: 'ເບຣກ',    unit: 'ຊຸດ',   barcode: '8850003456789', costPrice: 85000,  salePrice: 120000, currentStock: 2,   minStock: 5,  isActive: true, partsNumber: 'BRB-FPD-F01',   spec: '130x30mm',  yearRange: '2018-2024', vehicleType: 'ລົດໂຕ',   compatibleModels: ['Toyota Vios'] },
  { sku: 'SPK-NGK-01', name: 'ຫົວທຽນ NGK B8ES',        brand: 'NGK',         categoryId: 'c4', categoryName: 'ຈູດໄຟ',   unit: 'ອັນ',   barcode: '8850004567890', costPrice: 18000,  salePrice: 25000,  currentStock: 150, minStock: 30, isActive: true, partsNumber: 'NGK-B8ES',       spec: 'B8ES',      yearRange: '2005-2024', vehicleType: 'ລົດຈັກ',  compatibleModels: ['Honda', 'Yamaha', 'Suzuki'] },
  { sku: 'FLT-OIL-02', name: 'ກ່ອງກອງນໍ້າມັນ Honda',  brand: 'Honda',       categoryId: 'c2', categoryName: 'ກ່ອງກອງ', unit: 'ອັນ',   barcode: '8850005678901', costPrice: 22000,  salePrice: 35000,  currentStock: 1,   minStock: 10, isActive: true, partsNumber: '15400-KYJ-901', spec: 'OEM',       yearRange: '2012-2022', vehicleType: 'ລົດຈັກ',  compatibleModels: ['Honda PCX', 'Honda Click'] },
  { sku: 'BLT-FAN-02', name: 'ສາຍພານ Fan',             brand: 'Gates',       categoryId: 'c5', categoryName: 'ສາຍພານ',  unit: 'ເສັ້ນ',  barcode: '8850006789012', costPrice: 65000,  salePrice: 95000,  currentStock: 3,   minStock: 5,  isActive: true, partsNumber: 'GT-FAN-7PK',    spec: '7PK-1180',  yearRange: '2014-2023', vehicleType: 'ລົດໃຫຍ່', compatibleModels: ['Toyota Hilux'] },
];

const MOCK_STOCK_HISTORY = [
  { id: 'h1', type: 'IN',  qty: 50, note: 'ຮັບຂອງຈາກຜູ້ສະໜອງ', date: '2026-06-15', ref: 'PO-2026-001' },
  { id: 'h2', type: 'OUT', qty: 5,  note: 'ຂາຍອອກ',             date: '2026-06-18', ref: 'SL-2026-042' },
  { id: 'h3', type: 'OUT', qty: 3,  note: 'ຂາຍອອກ',             date: '2026-06-22', ref: 'SL-2026-055' },
  { id: 'h4', type: 'IN',  qty: 20, note: 'ຮັບຂອງເພີ່ມ',        date: '2026-06-28', ref: 'PO-2026-008' },
  { id: 'h5', type: 'OUT', qty: 2,  note: 'ຂາຍອອກ',             date: '2026-07-01', ref: 'SL-2026-071' },
];

const MOCK_PURCHASE_HISTORY = [
  { id: 'p1', ref: 'PO-2026-001', supplier: 'ບໍລິສັດ ລາວໂຕໂຍຕ້າ',   qty: 50,  costPrice: 35000, total: 1750000, date: '2026-06-15' },
  { id: 'p2', ref: 'PO-2026-008', supplier: 'ຮ້ານ ອາໄຫຼ່ ສຸວັນ',     qty: 20,  costPrice: 34000, total: 680000,  date: '2026-06-28' },
  { id: 'p3', ref: 'PO-2026-003', supplier: 'ບໍລິສັດ ລາວໂຕໂຍຕ້າ',   qty: 100, costPrice: 33000, total: 3300000, date: '2026-05-10' },
];

const MOCK_SALES_HISTORY = [
  { id: 's1', ref: 'SL-2026-042', customer: 'ທ. ສົມສາກ ພົມ',    qty: 5, salePrice: 50000, total: 250000, date: '2026-06-18' },
  { id: 's2', ref: 'SL-2026-055', customer: 'ນ. ມາລີ ແກ້ວ',     qty: 3, salePrice: 50000, total: 150000, date: '2026-06-22' },
  { id: 's3', ref: 'SL-2026-071', customer: 'ທ. ຄຳໄລ ສີທຳ',      qty: 2, salePrice: 50000, total: 100000, date: '2026-07-01' },
  { id: 's4', ref: 'SL-2026-019', customer: 'ລູກຄ້າທົ່ວໄປ',      qty: 8, salePrice: 48000, total: 384000, date: '2026-05-30' },
];

type Tab = 'info' | 'purchase' | 'sales';

export default function ProductDetailPage() {
  const { sku } = useParams<{ sku: string }>();
  const navigate = useNavigate();
  const { currency } = useSettingsStore();
  const [activeTab, setActiveTab]   = useState<Tab>('info');
  const [showEdit, setShowEdit]     = useState(false);
  const [showStockIn, setShowStockIn] = useState(false);
  const [products, setProducts]     = useState<Product[]>(MOCK_PRODUCTS);

  const product = products.find(p => p.sku === sku);

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-slate-400">ບໍ່ພົບສິນຄ້ານີ້</p>
        <Button variant="secondary" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} /> ກັບຄືນ
        </Button>
      </div>
    );
  }

  const profit = product.salePrice - product.costPrice;
  const profitPct = product.costPrice > 0 ? ((profit / product.costPrice) * 100).toFixed(1) : '0';
  const stockStatus = product.currentStock === 0 ? 'danger' : product.currentStock <= product.minStock ? 'warning' : 'success';
  const stockLabel  = product.currentStock === 0 ? 'ໝົດສາງ' : product.currentStock <= product.minStock ? 'ໃກ້ໝົດ' : 'ປົກກະຕິ';

  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-slate-400 hover:text-brand-700 transition-colors">
          <ArrowLeft size={15} />
          <span>ຈັດການສິນຄ້າ</span>
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700 font-medium">{product.name}</span>
      </div>

      {/* Hero card */}
      <div className="card p-5">
        <div className="flex items-start gap-5">
          {/* Part image */}
          <div className="w-20 h-20 rounded-2xl bg-brand-50 flex items-center justify-center flex-shrink-0 border border-brand-100">
            {getPartImage(product.sku)}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-slate-800 leading-tight">{product.name}</h1>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-xs font-mono bg-brand-50 text-brand-700 px-2 py-0.5 rounded-lg border border-brand-100">
                    {product.sku}
                  </span>
                  <Badge>{product.categoryName ?? product.categoryId}</Badge>
                  <Badge variant={stockStatus}>{stockLabel}</Badge>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button variant="secondary" size="sm" onClick={() => setShowStockIn(true)}>
                  <PackagePlus size={14} /> ເພີ່ມສາງ
                </Button>
                <Button size="sm" onClick={() => setShowEdit(true)}>
                  <Pencil size={14} /> ແກ້ໄຂ
                </Button>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t border-brand-50">
              <div>
                <p className="text-xs text-slate-400 mb-0.5">ລາຄາຊື້</p>
                <p className="text-base font-bold text-slate-700">{formatCurrency(product.costPrice, currency)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-0.5">ລາຄາຂາຍ</p>
                <p className="text-base font-bold text-brand-700">{formatCurrency(product.salePrice, currency)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-0.5">ກຳໄລ</p>
                <p className="text-base font-bold text-emerald-600">+{formatCurrency(profit, currency)} ({profitPct}%)</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-0.5">ສາງຄົງເຫຼືອ</p>
                <p className={`text-base font-bold ${product.currentStock <= product.minStock ? 'text-red-600' : 'text-slate-700'}`}>
                  {formatNumber(product.currentStock)} {product.unit}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body: 1/3 + 2/3 */}
      <div className="grid grid-cols-3 gap-4">

        {/* Left: specs */}
        <div className="space-y-3">
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">ຂໍ້ມູນສິນຄ້າ</h3>
            {[
              { icon: <Hash size={14}/>,          label: 'Parts No.',    value: product.partsNumber },
              { icon: <Barcode size={14}/>,        label: 'Barcode',      value: product.barcode },
              { icon: <Tag size={14}/>,            label: 'ຍີ່ຫໍ້',       value: product.brand },
              { icon: <Boxes size={14}/>,          label: 'ໜ່ວຍ',         value: product.unit },
              { icon: <Wrench size={14}/>,         label: 'Spec',         value: product.spec },
              { icon: <CalendarRange size={14}/>,  label: 'ລັດປີ',        value: product.yearRange },
              { icon: <Car size={14}/>,            label: 'ປະເພດລົດ',    value: product.vehicleType },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-start gap-2.5">
                <span className="text-slate-400 mt-0.5 flex-shrink-0">{icon}</span>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400">{label}</p>
                  <p className="text-xs font-medium text-slate-700 truncate">{value || '—'}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Compatible models */}
          {(product.compatibleModels?.length ?? 0) > 0 && (
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">ລຸ້ນທີ່ໃຊ້ໄດ້</h3>
              <div className="flex flex-wrap gap-1.5">
                {product.compatibleModels!.map(m => (
                  <span key={m} className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">{m}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: tabs */}
        <div className="col-span-2 card overflow-hidden">
          {/* Tab header */}
          <div className="flex border-b border-brand-100">
            {([
              { key: 'info',     label: 'ຂໍ້ມູນສາງ',          icon: <BarChart3 size={14}/> },

              { key: 'purchase', label: 'ປະຫວັດນຳເຂົ້າ',      icon: <Truck size={14}/> },
              { key: 'sales',    label: 'ປະຫວັດການຂາຍ',       icon: <ShoppingCart size={14}/> },
            ] as { key: Tab; label: string; icon: React.ReactNode }[]).map(t => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`flex items-center gap-1.5 px-5 py-3 text-xs font-medium border-b-2 transition-colors ${
                  activeTab === t.key
                    ? 'border-brand-700 text-brand-700'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* Tab: stock info */}
            {activeTab === 'info' && (
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'ສາງຄົງເຫຼືອ',     value: `${formatNumber(product.currentStock)} ${product.unit}`, color: product.currentStock <= product.minStock ? 'text-red-600' : 'text-slate-800' },
                  { label: 'ຈຳນວນເຕືອນ',      value: `${formatNumber(product.minStock)} ${product.unit}`,    color: 'text-slate-800' },
                  { label: 'ສະຖານະສາງ',       value: stockLabel,  color: stockStatus === 'success' ? 'text-emerald-600' : stockStatus === 'warning' ? 'text-amber-600' : 'text-red-600' },
                  { label: 'ລາຄາຊື້',          value: formatCurrency(product.costPrice, currency),  color: 'text-slate-800' },
                  { label: 'ລາຄາຂາຍ',         value: formatCurrency(product.salePrice, currency),  color: 'text-brand-700' },
                  { label: 'ກຳໄລ / ໜ່ວຍ',     value: `${formatCurrency(profit, currency)} (${profitPct}%)`, color: 'text-emerald-600' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-slate-50 rounded-xl p-3">
                    <p className="text-[11px] text-slate-400 mb-1">{label}</p>
                    <p className={`text-sm font-bold ${color}`}>{value}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Tab: purchase history */}
            {activeTab === 'purchase' && (
              <div className="divide-y divide-slate-100">
                <div className="grid grid-cols-5 pb-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                  <span className="col-span-2">ອ້າງອີງ / ຜູ້ສະໜອງ</span>
                  <span className="text-right">ຈຳນວນ</span>
                  <span className="text-right">ລາຄາ/ໜ່ວຍ</span>
                  <span className="text-right">ລວມ</span>
                </div>
                {MOCK_PURCHASE_HISTORY.map(p => (
                  <div key={p.id} className="grid grid-cols-5 py-2.5 items-center">
                    <div className="col-span-2">
                      <p className="text-xs font-medium text-slate-700">{p.ref}</p>
                      <p className="text-[10px] text-slate-400">{p.supplier} · {p.date}</p>
                    </div>
                    <p className="text-xs text-slate-600 text-right">{p.qty} {product.unit}</p>
                    <p className="text-xs text-slate-600 text-right">{formatCurrency(p.costPrice, currency)}</p>
                    <p className="text-xs font-bold text-slate-800 text-right">{formatCurrency(p.total, currency)}</p>
                  </div>
                ))}
                <div className="flex justify-between pt-3 text-xs font-bold">
                  <span className="text-slate-500">ລວມທັງໝົດ</span>
                  <span className="text-brand-700">
                    {formatCurrency(MOCK_PURCHASE_HISTORY.reduce((s, p) => s + p.total, 0), currency)}
                  </span>
                </div>
              </div>
            )}

            {/* Tab: sales history */}
            {activeTab === 'sales' && (
              <div className="divide-y divide-slate-100">
                <div className="grid grid-cols-5 pb-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                  <span className="col-span-2">ອ້າງອີງ / ລູກຄ້າ</span>
                  <span className="text-right">ຈຳນວນ</span>
                  <span className="text-right">ລາຄາ/ໜ່ວຍ</span>
                  <span className="text-right">ລວມ</span>
                </div>
                {MOCK_SALES_HISTORY.map(s => (
                  <div key={s.id} className="grid grid-cols-5 py-2.5 items-center">
                    <div className="col-span-2">
                      <p className="text-xs font-medium text-slate-700">{s.ref}</p>
                      <p className="text-[10px] text-slate-400">{s.customer} · {s.date}</p>
                    </div>
                    <p className="text-xs text-slate-600 text-right">{s.qty} {product.unit}</p>
                    <p className="text-xs text-slate-600 text-right">{formatCurrency(s.salePrice, currency)}</p>
                    <p className="text-xs font-bold text-brand-700 text-right">{formatCurrency(s.total, currency)}</p>
                  </div>
                ))}
                <div className="flex justify-between pt-3 text-xs font-bold">
                  <span className="text-slate-500">ລວມທັງໝົດ</span>
                  <span className="text-brand-700">
                    {formatCurrency(MOCK_SALES_HISTORY.reduce((s, x) => s + x.total, 0), currency)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit modal */}
      <ProductForm
        open={showEdit}
        onClose={() => setShowEdit(false)}
        product={product as any}
        onSave={(data: any) => {
          const compatibleModels = data.compatibleModels
            ? data.compatibleModels.split(',').map((s: string) => s.trim()).filter(Boolean)
            : product.compatibleModels;
          setProducts(prev => prev.map(p => p.sku === product.sku
            ? { ...p, ...data, compatibleModels }
            : p
          ));
        }}
      />

      {/* Stock in modal */}
      <StockInModal
        open={showStockIn}
        onClose={() => setShowStockIn(false)}
        product={product as any}
        products={products as any}
        onConfirm={(sku, qty) => {
          setProducts(prev => prev.map(p => p.sku === sku
            ? { ...p, currentStock: p.currentStock + qty }
            : p
          ));
        }}
      />
    </div>
  );
}
