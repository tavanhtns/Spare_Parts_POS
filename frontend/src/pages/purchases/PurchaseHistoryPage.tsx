import { useState } from 'react';
import { History, Search, Eye, CheckCircle2, Clock, XCircle, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/formatters';

type ImportStatus = 'COMPLETED' | 'PENDING' | 'CANCELLED';

interface ImportRecord {
  id: string;
  supplier: string;
  date: string;
  items: number;
  total: number;
  status: ImportStatus;
  ref: string;
  note: string;
}

const MOCK: ImportRecord[] = [
  { id: 'IMP-0015', supplier: 'ບໍລິສັດ ໂຕໂຍຕ້າ ລາວ', date: '19/06/2026', items: 8,  total: 4500000, status: 'COMPLETED', ref: 'GR-001', note: 'ອາໄຫຼ່ Toyota ຊຸດ A' },
  { id: 'IMP-0014', supplier: 'ຮ້ານ ອາໄຫຼ່ ABC',       date: '18/06/2026', items: 3,  total: 1200000, status: 'COMPLETED', ref: 'GR-002', note: '' },
  { id: 'IMP-0013', supplier: 'ບໍລິສັດ Honda Lao',     date: '17/06/2026', items: 12, total: 8800000, status: 'PENDING',   ref: 'GR-003', note: 'ລໍຖ້າຮັບເຄື່ອງ' },
  { id: 'IMP-0012', supplier: 'ຮ້ານ ອາໄຫຼ່ XYZ',       date: '15/06/2026', items: 5,  total: 2100000, status: 'CANCELLED', ref: 'GR-004', note: 'ສິນຄ້າບໍ່ຕົງຕາມສັ່ງ' },
  { id: 'IMP-0011', supplier: 'ບໍລິສັດ ໂຕໂຍຕ້າ ລາວ', date: '14/06/2026', items: 6,  total: 3300000, status: 'COMPLETED', ref: 'GR-005', note: '' },
  { id: 'IMP-0010', supplier: 'ບໍລິສັດ Mitsubishi Lao', date: '12/06/2026', items: 10, total: 6200000, status: 'COMPLETED', ref: 'GR-006', note: '' },
  { id: 'IMP-0009', supplier: 'ຮ້ານ ອາໄຫຼ່ ABC',       date: '10/06/2026', items: 4,  total: 980000,  status: 'COMPLETED', ref: 'GR-007', note: '' },
];

const STATUS_MAP: Record<ImportStatus, { label: string; color: string; icon: React.ReactNode }> = {
  COMPLETED: { label: 'ສຳເລັດ',   color: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle2 size={12} /> },
  PENDING:   { label: 'ລໍຖ້າ',    color: 'bg-amber-100 text-amber-700',    icon: <Clock size={12} /> },
  CANCELLED: { label: 'ຍົກເລີກ', color: 'bg-red-100 text-red-700',        icon: <XCircle size={12} /> },
};

type TabStatus = 'ALL' | ImportStatus;

export default function PurchaseHistoryPage() {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<TabStatus>('ALL');
  const [selected, setSelected] = useState<ImportRecord | null>(null);

  const filtered = MOCK.filter(r => {
    const matchSearch = r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.supplier.toLowerCase().includes(search.toLowerCase());
    const matchTab = tab === 'ALL' || r.status === tab;
    return matchSearch && matchTab;
  });

  const totalCompleted = MOCK.filter(r => r.status === 'COMPLETED').reduce((s, r) => s + r.total, 0);

  const tabs: { value: TabStatus; label: string }[] = [
    { value: 'ALL', label: 'ທັງໝົດ' },
    { value: 'COMPLETED', label: 'ສຳເລັດ' },
    { value: 'PENDING', label: 'ລໍຖ້າ' },
    { value: 'CANCELLED', label: 'ຍົກເລີກ' },
  ];

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brand-50"><History size={20} className="text-brand-600" /></div>
          <div><p className="text-xs text-slate-400">ທັງໝົດ</p><p className="text-xl font-bold text-brand-700">{MOCK.length}</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-50"><CheckCircle2 size={20} className="text-emerald-600" /></div>
          <div><p className="text-xs text-slate-400">ສຳເລັດ</p><p className="text-xl font-bold text-emerald-600">{MOCK.filter(r => r.status === 'COMPLETED').length}</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-purple-50"><TrendingUp size={20} className="text-purple-600" /></div>
          <div><p className="text-xs text-slate-400">ມູນຄ່ານຳເຂົ້າ</p><p className="text-lg font-bold text-purple-600">{formatCurrency(totalCompleted, 'LAK')}</p></div>
        </div>
      </div>

      <div className="card p-5 space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="ຄົ້ນຫາ..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            leftIcon={<Search size={15} />}
            className="max-w-xs"
          />
          <div className="flex gap-1 bg-brand-50 p-1 rounded-xl">
            {tabs.map(t => (
              <button
                key={t.value}
                onClick={() => setTab(t.value)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                  tab === t.value ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-500 hover:text-brand-700'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100">
                <th className="text-left py-2 px-3 text-xs text-slate-500 font-medium">ເລກນຳເຂົ້າ</th>
                <th className="text-left py-2 px-3 text-xs text-slate-500 font-medium">ຜູ້ສະໜອງ</th>
                <th className="text-center py-2 px-3 text-xs text-slate-500 font-medium">ວັນທີ</th>
                <th className="text-center py-2 px-3 text-xs text-slate-500 font-medium">ລາຍການ</th>
                <th className="text-right py-2 px-3 text-xs text-slate-500 font-medium">ມູນຄ່າ</th>
                <th className="text-center py-2 px-3 text-xs text-slate-500 font-medium">ສະຖານະ</th>
                <th className="py-2 px-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {filtered.map(r => {
                const s = STATUS_MAP[r.status];
                return (
                  <tr key={r.id} className="hover:bg-brand-50/50 transition-colors">
                    <td className="py-3 px-3 font-mono font-medium text-brand-700">{r.id}</td>
                    <td className="py-3 px-3 font-medium text-slate-700">{r.supplier}</td>
                    <td className="py-3 px-3 text-center text-slate-500">{r.date}</td>
                    <td className="py-3 px-3 text-center text-slate-600">{r.items}</td>
                    <td className="py-3 px-3 text-right font-medium text-slate-700">{formatCurrency(r.total, 'LAK')}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', s.color)}>
                        {s.icon}{s.label}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <button onClick={() => setSelected(r)} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-center text-slate-400 text-sm py-8">ບໍ່ພົບຂໍ້ມູນ</p>
          )}
        </div>
      </div>

      {/* Detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`ລາຍລະອຽດ — ${selected?.id}`} size="sm">
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['ເລກນຳເຂົ້າ', selected.id],
                ['ອ້າງອີງ GR', selected.ref],
                ['ຜູ້ສະໜອງ', selected.supplier],
                ['ວັນທີ', selected.date],
                ['ລາຍການ', String(selected.items)],
                ['ໝາຍເຫດ', selected.note || '-'],
              ].map(([k, v]) => (
                <div key={k} className="bg-brand-50 rounded-xl p-3">
                  <p className="text-xs text-slate-400">{k}</p>
                  <p className="font-medium text-slate-700 mt-0.5">{v}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between p-3 bg-brand-700 rounded-xl text-white">
              <span>ມູນຄ່າລວມ</span>
              <span className="font-bold">{formatCurrency(selected.total, 'LAK')}</span>
            </div>
            <div className="flex justify-center">
              <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium', STATUS_MAP[selected.status].color)}>
                {STATUS_MAP[selected.status].icon}
                {STATUS_MAP[selected.status].label}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
