import { useState, useMemo, useRef } from 'react';
import { Search, CalendarDays, Receipt, TrendingUp, ShoppingBag, X, Printer, XCircle, RefreshCcw, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { useSalesStore, type SaleStatus as StoreSaleStatus } from '@/stores/salesStore';
import { cn } from '@/lib/utils';

// ---- Types ----
type PaymentMethod = 'CASH' | 'TRANSFER' | 'QR' | 'SPLIT' | 'CREDIT';
type SaleStatus = 'paid' | 'pending' | 'overdue' | 'voided' | 'refunded' | 'COMPLETED' | 'VOIDED' | 'REFUNDED';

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
  discount?: number;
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
    items: [{ name: 'ຫົວທຽນ NGK B8ES', qty: 2, price: 50000 }, { name: 'ນໍ້າມັນ 10W40', qty: 1, price: 120000 }],
    subtotal: 220000, vat: 22000, total: 242000, payment: 'CASH', status: 'paid',
  },
  {
    id: '2', invoiceNo: 'INV-001044', date: '2026-06-19', time: '13:10',
    customer: 'ນ. ມາລີ', cashier: 'ແອດມິນ',
    items: [{ name: 'ຜ້າເບຣກໜ້າ', qty: 1, price: 250000 }],
    subtotal: 250000, vat: 25000, total: 275000, payment: 'TRANSFER', status: 'paid',
  },
  {
    id: '3', invoiceNo: 'INV-001043', date: '2026-06-19', time: '10:45',
    customer: 'ທ. ວິໄລ', cashier: 'ຄ້າຂາຍ 1',
    items: [{ name: 'ກ່ອງກອງອາກາດ', qty: 1, price: 85000 }, { name: 'ກ່ອງກອງນໍ້າມັນ', qty: 1, price: 45000 }, { name: 'ຫົວທຽນ NGK B8ES', qty: 4, price: 50000 }],
    subtotal: 330000, vat: 33000, total: 363000, payment: 'QR', status: 'paid',
  },
  {
    id: '4', invoiceNo: 'INV-001042', date: '2026-06-18', time: '16:30',
    customer: 'ທ. ບຸນມີ', cashier: 'ຄ້າຂາຍ 1',
    items: [{ name: 'ສາຍພານ Fan', qty: 1, price: 95000 }],
    subtotal: 95000, vat: 9500, total: 104500, payment: 'CASH', status: 'pending',
  },
  {
    id: '5', invoiceNo: 'INV-001041', date: '2026-06-18', time: '11:20',
    customer: 'ທ. ສົມພອນ', cashier: 'ແອດມິນ',
    items: [{ name: 'ນໍ້າມັນ 10W40', qty: 3, price: 120000 }, { name: 'ຜ້າເບຣກໜ້າ', qty: 2, price: 250000 }],
    subtotal: 860000, vat: 86000, total: 946000, payment: 'TRANSFER', status: 'paid',
  },
  {
    id: '6', invoiceNo: 'INV-001040', date: '2026-06-17', time: '09:15',
    customer: 'ນ. ສຸດາ', cashier: 'ຄ້າຂາຍ 1',
    items: [{ name: 'ຄລັດສ໌ຈານ', qty: 1, price: 180000 }],
    subtotal: 180000, vat: 18000, total: 198000, payment: 'CASH', status: 'overdue',
  },
  {
    id: '7', invoiceNo: 'INV-001039', date: '2026-06-17', time: '14:50',
    customer: 'ທ. ລໍາໄພ', cashier: 'ແອດມິນ',
    items: [{ name: 'ຝາຣາດຽເຕີ', qty: 2, price: 35000 }, { name: 'ຫົວທຽນ NGK B8ES', qty: 1, price: 50000 }],
    subtotal: 120000, vat: 12000, total: 132000, payment: 'QR', status: 'paid',
  },
];

// ---- Helpers ----
const PAYMENT_LABEL: Record<string, string> = { CASH: 'ເງິນສົດ', TRANSFER: 'ໂອນ', QR: 'QR', SPLIT: 'ປະສົມ', CREDIT: 'ຕິດໜີ້' };

const STATUS_META: Record<string, { label: string; cls: string }> = {
  paid:       { label: 'ຊຳລະແລ້ວ',      cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
  COMPLETED:  { label: 'ຊຳລະແລ້ວ',      cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
  pending:    { label: 'ຍັງບໍ່ທັນຊຳລະ', cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200' },
  overdue:    { label: 'ຄ້າງຈ່າຍ',       cls: 'bg-red-50 text-red-600 ring-1 ring-red-200' },
  voided:     { label: 'ຍົກເລີກ',        cls: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200' },
  VOIDED:     { label: 'ຍົກເລີກ',        cls: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200' },
  refunded:   { label: 'ຄືນເງິນ',        cls: 'bg-purple-50 text-purple-600 ring-1 ring-purple-200' },
  REFUNDED:   { label: 'ຄືນເງິນ',        cls: 'bg-purple-50 text-purple-600 ring-1 ring-purple-200' },
};

const FILTER_TABS: { key: SaleStatus | 'all'; label: string }[] = [
  { key: 'all',     label: 'ທັງໝົດ' },
  { key: 'paid',    label: 'ຊຳລະແລ້ວ' },
  { key: 'pending', label: 'ຍັງບໍ່ທັນຊຳລະ' },
  { key: 'overdue', label: 'ຄ້າງຈ່າຍ' },
  { key: 'voided',  label: 'ຍົກເລີກ' },
];

// ---- Confirm Modal ----
function ConfirmModal({ title, body, confirmLabel, confirmCls, icon, onConfirm, onClose }: {
  title: string; body: string; confirmLabel: string; confirmCls: string;
  icon: React.ReactNode; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xs p-6 flex flex-col items-center text-center gap-3">
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-1">
          {icon}
        </div>
        <p className="font-semibold text-slate-800 text-base">{title}</p>
        <p className="text-sm text-slate-500 leading-relaxed">{body}</p>
        <div className="flex gap-2 w-full mt-1">
          <button onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            ຍົກເລີກ
          </button>
          <button onClick={() => { onConfirm(); onClose(); }}
            className={cn('flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-colors', confirmCls)}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Detail Modal ----
function SaleDetailModal({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  const { currency } = useSettingsStore();
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const win = window.open('', '_blank', 'width=400,height=600');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html><html><head><meta charset="utf-8">
      <title>${sale.invoiceNo}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Phetsarath OT', 'Noto Sans Lao', sans-serif; font-size: 13px; color: #111; padding: 16px; width: 300px; }
        .center { text-align: center; }
        .bold { font-weight: 700; }
        .divider { border-top: 1px dashed #999; margin: 8px 0; }
        .row { display: flex; justify-content: space-between; margin: 3px 0; }
        .total-row { display: flex; justify-content: space-between; font-weight: 700; font-size: 15px; margin-top: 4px; }
        .small { font-size: 11px; color: #555; }
        h2 { font-size: 16px; margin: 4px 0; }
      </style></head><body>${content}</body></html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-100">
          <div>
            <p className="font-semibold text-brand-700">{sale.invoiceNo}</p>
            <p className="text-xs text-slate-500">{sale.date} · {sale.time} · {sale.cashier}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors"
            >
              <Printer size={13} /> ພິມໃບບິນ
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-50 text-slate-400 hover:text-slate-600">
              <X size={18} />
            </button>
          </div>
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
            <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium', STATUS_META[sale.status]?.cls ?? '')}>
              {STATUS_META[sale.status]?.label ?? sale.status}
            </span>
          </div>
        </div>
      </div>

      {/* Hidden print content */}
      <div ref={printRef} style={{ display: 'none' }}>
        <div className="center bold"><h2>ໃບບິນຊື້ຂາຍ</h2></div>
        <div className="center small" style={{ marginTop: 4 }}>Systory Spare Parts POS</div>
        <div className="divider" />
        <div className="row"><span className="small">ເລກບິນ:</span><span className="bold">{sale.invoiceNo}</span></div>
        <div className="row"><span className="small">ວັນທີ:</span><span>{sale.date} {sale.time}</span></div>
        <div className="row"><span className="small">ລູກຄ້າ:</span><span>{sale.customer}</span></div>
        <div className="row"><span className="small">ພະນັກງານ:</span><span>{sale.cashier}</span></div>
        <div className="row"><span className="small">ວິທີຊຳລະ:</span><span>{PAYMENT_LABEL[sale.payment]}</span></div>
        <div className="divider" />
        {sale.items.map((item, i) => (
          <div key={i}>
            <div style={{ marginBottom: 2 }}>{item.name}</div>
            <div className="row small">
              <span>{item.qty} × {item.price.toLocaleString('lo-LA')} ₭</span>
              <span className="bold">{(item.qty * item.price).toLocaleString('lo-LA')} ₭</span>
            </div>
          </div>
        ))}
        <div className="divider" />
        <div className="row small"><span>ລວມຍອດ</span><span>{sale.subtotal.toLocaleString('lo-LA')} ₭</span></div>
        <div className="row small"><span>ອາກອນ 10%</span><span>{sale.vat.toLocaleString('lo-LA')} ₭</span></div>
        <div className="divider" />
        <div className="total-row"><span>ຍອດລວມ</span><span>{sale.total.toLocaleString('lo-LA')} ₭</span></div>
        <div className="divider" />
        <div className="center small" style={{ marginTop: 8 }}>ຂອບໃຈທີ່ໃຊ້ບໍລິການ</div>
      </div>
    </div>
  );
}

// ---- Main Page ----
export default function SalesHistoryPage() {
  const { currency } = useSettingsStore();
  const { sales: storeSales, updateStatus, removeSale } = useSalesStore();
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState<SaleStatus | 'all'>('all');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ sale: Sale; type: 'voided' | 'refunded' | 'delete' } | null>(null);
  const [mockDeleted, setMockDeleted] = useState<Set<string>>(new Set());
  const [mockOverrides, setMockOverrides] = useState<Record<string, SaleStatus>>({});

  const ALL_SALES = useMemo(() => {
    const mocks = MOCK_SALES
      .filter(s => !mockDeleted.has(s.id))
      .map(s => mockOverrides[s.id] ? { ...s, status: mockOverrides[s.id] } : s);
    return [...storeSales, ...mocks];
  }, [storeSales, mockOverrides, mockDeleted]);

  function handleUpdateStatus(id: string, status: SaleStatus) {
    const isMock = MOCK_SALES.some(s => s.id === id);
    if (isMock) setMockOverrides(prev => ({ ...prev, [id]: status }));
    else updateStatus(id, status as StoreSaleStatus);
  }

  function handleDelete(id: string) {
    const isMock = MOCK_SALES.some(s => s.id === id);
    if (isMock) setMockDeleted(prev => new Set([...prev, id]));
    else removeSale(id);
  }

  const filtered = useMemo(() => {
    return ALL_SALES.filter((s) => {
      const matchSearch = !search ||
        s.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
        s.customer.toLowerCase().includes(search.toLowerCase());
      const matchFrom = !dateFrom || s.date >= dateFrom;
      const matchTo = !dateTo || s.date <= dateTo;
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      return matchSearch && matchFrom && matchTo && matchStatus;
    });
  }, [ALL_SALES, search, dateFrom, dateTo, statusFilter]);

  const stats = useMemo(() => {
    const paid = ALL_SALES.filter((s) => s.status === 'paid');
    return {
      totalBills: paid.length,
      totalAmount: paid.reduce((sum, s) => sum + s.total, 0),
      avgBill: paid.length ? paid.reduce((sum, s) => sum + s.total, 0) / paid.length : 0,
    };
  }, [ALL_SALES]);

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
          <div className="relative sm:col-span-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ຄົ້ນຫາເລກບິນ, ລູກຄ້າ..."
              className="input-field pl-9"
            />
          </div>
          <div className="relative">
            <CalendarDays size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="input-field pl-9" />
          </div>
          <div className="relative">
            <CalendarDays size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="input-field pl-9" />
          </div>
        </div>
        {/* Status filter tabs */}
        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map(tab => (
            <button key={tab.key} onClick={() => setStatusFilter(tab.key as SaleStatus | 'all')}
              className={cn('px-3 py-1.5 text-xs rounded-xl transition-colors',
                statusFilter === tab.key
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              )}>
              {tab.label}
              <span className="ml-1 opacity-60">
                ({tab.key === 'all' ? ALL_SALES.length : ALL_SALES.filter(s => s.status === tab.key).length})
              </span>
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
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500">ສະຖານະ</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    ບໍ່ພົບຂໍ້ມູນ
                  </td>
                </tr>
              ) : (
                filtered.map((sale) => (
                  <tr key={sale.id} onClick={() => setSelectedSale(sale)} className="hover:bg-brand-50/50 transition-colors cursor-pointer">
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
                      <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', STATUS_META[sale.status]?.cls ?? '')}>
                        {STATUS_META[sale.status]?.label ?? sale.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {sale.status !== 'voided' && sale.status !== 'VOIDED' && (
                          <button
                            onClick={e => { e.stopPropagation(); setConfirmAction({ sale, type: 'voided' }); }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            title="ຍົກເລີກ"
                          >
                            <XCircle size={15} />
                          </button>
                        )}
                        <button
                          onClick={e => { e.stopPropagation(); setConfirmAction({ sale, type: 'delete' }); }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="ລົບ"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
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

      {/* Confirm modal */}
      {confirmAction && (() => {
        const { sale, type } = confirmAction;
        const cfg = {
          voided:   { icon: <XCircle size={26} className="text-red-500" />,    title: 'ຢືນຢັນຍົກເລີກ',  body: `ທ່ານຕ້ອງການຍົກເລີກໃບບິນ ${sale.invoiceNo} ຂອງ ${sale.customer}?`,  label: 'ຍົກເລີກໃບບິນ', cls: 'bg-red-500 hover:bg-red-600' },
          refunded: { icon: <RefreshCcw size={26} className="text-purple-500" />, title: 'ຢືນຢັນຄືນເງິນ', body: `ທ່ານຕ້ອງການຄືນເງິນໃບບິນ ${sale.invoiceNo} ຂອງ ${sale.customer}?`, label: 'ຄືນເງິນ',      cls: 'bg-purple-500 hover:bg-purple-600' },
          delete:   { icon: <Trash2 size={26} className="text-red-500" />,      title: 'ຢືນຢັນການລົບ',  body: `ທ່ານຕ້ອງການລົບໃບບິນ ${sale.invoiceNo} ຂອງ ${sale.customer} ອອກຈາກລະບົບ?`, label: 'ລົບ', cls: 'bg-red-500 hover:bg-red-600' },
        }[type];
        return (
          <ConfirmModal
            icon={cfg.icon} title={cfg.title} body={cfg.body}
            confirmLabel={cfg.label} confirmCls={cfg.cls}
            onConfirm={() => type === 'delete' ? handleDelete(sale.id) : handleUpdateStatus(sale.id, type as SaleStatus)}
            onClose={() => setConfirmAction(null)}
          />
        );
      })()}
    </div>
  );
}
