import { useState, useMemo } from 'react';
import { Search, CalendarDays, Receipt, TrendingUp, ShoppingBag, Eye, X } from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

// ---- Types ----
type PaymentMethod = 'CASH' | 'TRANSFER' | 'QR';
type SaleStatus = 'COMPLETED' | 'VOIDED' | 'REFUNDED';

interface SaleItem {
  name: string;
  qty: number;
  price: number;
}

interface Sale {
  id: string;
  invoiceNo: string;
  date: string;
  time: string;
  customer: string;
  items: SaleItem[];
  subtotal: number;
  vat: number;
  total: number;
  payment: PaymentMethod;
  status: SaleStatus;
  cashier: string;
}

// ---- Mock data ----
const MOCK_SALES: Sale[] = [
  {
    id: '1', invoiceNo: 'INV-001045', date: '2026-06-19', time: '15:27',
    customer: 'ທ. ສົມໃຈ', cashier: 'ແອດມິນ',
    items: [
      { name: 'ຫົວທຽນ NGK B8ES', qty: 2, price: 50000 },
      { name: 'ນໍ້າມັນ 10W40', qty: 1, price: 120000 },
    ],
    subtotal: 220000, vat: 22000, total: 242000, payment: 'CASH', status: 'COMPLETED',
  },
  {
    id: '2', invoiceNo: 'INV-001044', date: '2026-06-19', time: '13:10',
    customer: 'ນ. ມາລີ', cashier: 'ແອດມິນ',
    items: [
      { name: 'ຜ້າເບຣກໜ້າ', qty: 1, price: 250000 },
    ],
    subtotal: 250000, vat: 25000, total: 275000, payment: 'TRANSFER', status: 'COMPLETED',
  },
  {
    id: '3', invoiceNo: 'INV-001043', date: '2026-06-19', time: '10:45',
    customer: 'ທ. ວິໄລ', cashier: 'ຄ້າຂາຍ 1',
    items: [
      { name: 'ກ່ອງກອງອາກາດ', qty: 1, price: 85000 },
      { name: 'ກ່ອງກອງນໍ້າມັນ', qty: 1, price: 45000 },
      { name: 'ຫົວທຽນ NGK B8ES', qty: 4, price: 50000 },
    ],
    subtotal: 330000, vat: 33000, total: 363000, payment: 'QR', status: 'COMPLETED',
  },
  {
    id: '4', invoiceNo: 'INV-001042', date: '2026-06-18', time: '16:30',
    customer: 'ທ. ບຸນມີ', cashier: 'ຄ້າຂາຍ 1',
    items: [
      { name: 'ສາຍພານ Fan', qty: 1, price: 95000 },
    ],
    subtotal: 95000, vat: 9500, total: 104500, payment: 'CASH', status: 'VOIDED',
  },
  {
    id: '5', invoiceNo: 'INV-001041', date: '2026-06-18', time: '11:20',
    customer: 'ທ. ສົມພອນ', cashier: 'ແອດມິນ',
    items: [
      { name: 'ນໍ້າມັນ 10W40', qty: 3, price: 120000 },
      { name: 'ຜ້າເບຣກໜ້າ', qty: 2, price: 250000 },
    ],
    subtotal: 860000, vat: 86000, total: 946000, payment: 'TRANSFER', status: 'COMPLETED',
  },
  {
    id: '6', invoiceNo: 'INV-001040', date: '2026-06-17', time: '09:15',
    customer: 'ນ. ສຸດາ', cashier: 'ຄ້າຂາຍ 1',
    items: [
      { name: 'ຄລັດສ໌ຈານ', qty: 1, price: 180000 },
    ],
    subtotal: 180000, vat: 18000, total: 198000, payment: 'CASH', status: 'REFUNDED',
  },
  {
    id: '7', invoiceNo: 'INV-001039', date: '2026-06-17', time: '14:50',
    customer: 'ທ. ລໍາໄພ', cashier: 'ແອດມິນ',
    items: [
      { name: 'ຝາຣາດຽເຕີ', qty: 2, price: 35000 },
      { name: 'ຫົວທຽນ NGK B8ES', qty: 1, price: 50000 },
    ],
    subtotal: 120000, vat: 12000, total: 132000, payment: 'QR', status: 'COMPLETED',
  },
];

// ---- Helpers ----
const PAYMENT_LABEL: Record<PaymentMethod, string> = { CASH: 'ກຸ່ນສົດ', TRANSFER: 'ໂອນ', QR: 'QR' };
const STATUS_STYLE: Record<SaleStatus, string> = {
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  VOIDED: 'bg-red-50 text-red-600',
  REFUNDED: 'bg-amber-50 text-amber-700',
};
const STATUS_LABEL: Record<SaleStatus, string> = { COMPLETED: 'ສຳເລັດ', VOIDED: 'ຍົກເລີກ', REFUNDED: 'ຄືນ' };

// ---- Detail Modal ----
function SaleDetailModal({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  const { currency } = useSettingsStore();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-100">
          <div>
            <p className="font-semibold text-brand-700">{sale.invoiceNo}</p>
            <p className="text-xs text-slate-500">{sale.date} · {sale.time} · {sale.cashier}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-50 text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {/* Customer + payment */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-slate-400 mb-0.5">ລູກຄ້າ</p>
              <p className="font-medium text-slate-700">{sale.customer}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-0.5">ວິທີຊຳລະ</p>
              <p className="font-medium text-slate-700">{PAYMENT_LABEL[sale.payment]}</p>
            </div>
          </div>

          {/* Items */}
          <div>
            <p className="text-xs text-slate-400 mb-2">ລາຍການ</p>
            <div className="space-y-2">
              {sale.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-slate-700">{item.name} <span className="text-slate-400">×{item.qty}</span></span>
                  <span className="font-medium text-slate-700">{formatCurrency(item.qty * item.price, currency)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="border-t border-dashed border-slate-200 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>ລວມຍອດ</span>
              <span>{formatCurrency(sale.subtotal, currency)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>ອາກອນ 10%</span>
              <span>{formatCurrency(sale.vat, currency)}</span>
            </div>
            <div className="flex justify-between font-bold text-brand-700 text-base pt-1 border-t border-slate-100">
              <span>ຍອດລວມ</span>
              <span>{formatCurrency(sale.total, currency)}</span>
            </div>
          </div>

          {/* Status */}
          <div className="flex justify-end">
            <span className={cn('badge text-xs font-medium px-3 py-1', STATUS_STYLE[sale.status])}>
              {STATUS_LABEL[sale.status]}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Main Page ----
export default function SalesHistoryPage() {
  const { currency } = useSettingsStore();
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState<SaleStatus | 'ALL'>('ALL');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  const filtered = useMemo(() => {
    return MOCK_SALES.filter((s) => {
      const matchSearch = !search ||
        s.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
        s.customer.toLowerCase().includes(search.toLowerCase());
      const matchFrom = !dateFrom || s.date >= dateFrom;
      const matchTo = !dateTo || s.date <= dateTo;
      const matchStatus = statusFilter === 'ALL' || s.status === statusFilter;
      return matchSearch && matchFrom && matchTo && matchStatus;
    });
  }, [search, dateFrom, dateTo, statusFilter]);

  const stats = useMemo(() => {
    const completed = filtered.filter((s) => s.status === 'COMPLETED');
    return {
      totalBills: completed.length,
      totalAmount: completed.reduce((sum, s) => sum + s.total, 0),
      avgBill: completed.length ? completed.reduce((sum, s) => sum + s.total, 0) / completed.length : 0,
    };
  }, [filtered]);

  const STATUS_TABS: { key: SaleStatus | 'ALL'; label: string }[] = [
    { key: 'ALL', label: 'ທັງໝົດ' },
    { key: 'COMPLETED', label: 'ສຳເລັດ' },
    { key: 'VOIDED', label: 'ຍົກເລີກ' },
    { key: 'REFUNDED', label: 'ຄືນ' },
  ];

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50">
            <Receipt size={18} className="text-brand-700" />
          </div>
          <div>
            <p className="text-xs text-slate-500">ຈຳນວນບິນ</p>
            <p className="text-xl font-bold text-brand-700">{stats.totalBills}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50">
            <TrendingUp size={18} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500">ຍອດລວມ</p>
            <p className="text-xl font-bold text-emerald-600">{formatCurrency(stats.totalAmount, currency)}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50">
            <ShoppingBag size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500">ສະເລ່ຍ/ບິນ</p>
            <p className="text-xl font-bold text-blue-600">{formatCurrency(stats.avgBill, currency)}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search */}
          <div className="relative sm:col-span-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ຄົ້ນຫາເລກບິນ, ລູກຄ້າ..."
              className="input-field pl-9"
            />
          </div>
          {/* Date From */}
          <div className="relative">
            <CalendarDays size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          {/* Date To */}
          <div className="relative">
            <CalendarDays size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="input-field pl-9"
            />
          </div>
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 flex-wrap">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                statusFilter === tab.key
                  ? 'bg-brand-700 text-white'
                  : 'bg-brand-50 text-slate-500 hover:bg-brand-100'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">ເລກບິນ</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">ວັນທີ</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">ລູກຄ້າ</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">ລາຍການ</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">ຍອດລວມ</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">ຊຳລະ</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">ສະຖານະ</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400">
                    ບໍ່ພົບຂໍ້ມູນ
                  </td>
                </tr>
              ) : (
                filtered.map((sale) => (
                  <tr key={sale.id} className="hover:bg-brand-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-brand-700">{sale.invoiceNo}</td>
                    <td className="px-4 py-3 text-slate-600">
                      <p>{sale.date}</p>
                      <p className="text-xs text-slate-400">{sale.time}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{sale.customer}</td>
                    <td className="px-4 py-3 text-center text-slate-500">{sale.items.length} ລາຍການ</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-800">
                      {formatCurrency(sale.total, currency)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {PAYMENT_LABEL[sale.payment]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('badge text-xs px-2.5 py-0.5', STATUS_STYLE[sale.status])}>
                        {STATUS_LABEL[sale.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedSale(sale)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-700 hover:bg-brand-50 transition-colors"
                        title="ເບິ່ງລາຍລະອຽດ"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-brand-50 flex items-center justify-between text-xs text-slate-500">
            <span>ສະແດງ {filtered.length} ລາຍການ</span>
            <span className="font-medium text-slate-700">
              ລວມ: {formatCurrency(filtered.filter(s => s.status === 'COMPLETED').reduce((sum, s) => sum + s.total, 0), currency)}
            </span>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selectedSale && (
        <SaleDetailModal sale={selectedSale} onClose={() => setSelectedSale(null)} />
      )}
    </div>
  );
}
