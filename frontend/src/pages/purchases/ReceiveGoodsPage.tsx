import { useState } from 'react';
import { PackageCheck, Plus, Search, Eye, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/formatters';

type ReceiveStatus = 'PENDING' | 'RECEIVED' | 'PARTIAL' | 'REJECTED';

interface ReceiveItem {
  id: string;
  poRef: string;
  supplier: string;
  date: string;
  items: number;
  total: number;
  status: ReceiveStatus;
  receivedBy: string;
}

const MOCK: ReceiveItem[] = [
  { id: 'GR-001', poRef: 'PO-2026-0012', supplier: 'ບໍລິສັດ ໂຕໂຍຕ້າ ລາວ', date: '19/06/2026', items: 8, total: 4500000, status: 'RECEIVED', receivedBy: 'Admin User' },
  { id: 'GR-002', poRef: 'PO-2026-0011', supplier: 'ຮ້ານ ອາໄຫຼ່ ABC', date: '18/06/2026', items: 3, total: 1200000, status: 'PARTIAL', receivedBy: 'ສົມຈິດ' },
  { id: 'GR-003', poRef: 'PO-2026-0010', supplier: 'ບໍລິສັດ Honda Lao', date: '17/06/2026', items: 12, total: 8800000, status: 'PENDING', receivedBy: '-' },
  { id: 'GR-004', poRef: 'PO-2026-0009', supplier: 'ຮ້ານ ອາໄຫຼ່ XYZ', date: '15/06/2026', items: 5, total: 2100000, status: 'REJECTED', receivedBy: 'Admin User' },
  { id: 'GR-005', poRef: 'PO-2026-0008', supplier: 'ບໍລິສັດ ໂຕໂຍຕ້າ ລາວ', date: '14/06/2026', items: 6, total: 3300000, status: 'RECEIVED', receivedBy: 'ສົມຈິດ' },
];

const STATUS_MAP: Record<ReceiveStatus, { label: string; color: string; icon: React.ReactNode }> = {
  RECEIVED: { label: 'ຮັບເຄື່ອງແລ້ວ', color: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle2 size={12} /> },
  PARTIAL:  { label: 'ຮັບບາງສ່ວນ',  color: 'bg-amber-100 text-amber-700',   icon: <Clock size={12} /> },
  PENDING:  { label: 'ລໍຖ້າຮັບ',    color: 'bg-brand-100 text-brand-700',   icon: <Clock size={12} /> },
  REJECTED: { label: 'ປະຕິເສດ',     color: 'bg-red-100 text-red-700',       icon: <XCircle size={12} /> },
};

export default function ReceiveGoodsPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ReceiveItem | null>(null);

  const filtered = MOCK.filter(r =>
    r.id.toLowerCase().includes(search.toLowerCase()) ||
    r.supplier.toLowerCase().includes(search.toLowerCase()) ||
    r.poRef.toLowerCase().includes(search.toLowerCase())
  );

  const counts = {
    all: MOCK.length,
    pending: MOCK.filter(r => r.status === 'PENDING').length,
    received: MOCK.filter(r => r.status === 'RECEIVED').length,
  };

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brand-50"><PackageCheck size={20} className="text-brand-600" /></div>
          <div><p className="text-xs text-slate-400">ທັງໝົດ</p><p className="text-xl font-bold text-brand-700">{counts.all}</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-50"><Clock size={20} className="text-amber-600" /></div>
          <div><p className="text-xs text-slate-400">ລໍຖ້າ</p><p className="text-xl font-bold text-amber-600">{counts.pending}</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-50"><CheckCircle2 size={20} className="text-emerald-600" /></div>
          <div><p className="text-xs text-slate-400">ຮັບແລ້ວ</p><p className="text-xl font-bold text-emerald-600">{counts.received}</p></div>
        </div>
      </div>

      {/* Table card */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <Input
            placeholder="ຄົ້ນຫາ GR, ຜູ້ສະໜອງ, PO..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            leftIcon={<Search size={15} />}
            className="max-w-xs"
          />
          <Button size="sm"><Plus size={14} /> ກວດຮັບເຄື່ອງ</Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100">
                <th className="text-left py-2 px-3 text-xs text-slate-500 font-medium">ເລກ GR</th>
                <th className="text-left py-2 px-3 text-xs text-slate-500 font-medium">ອ້າງອີງ PO</th>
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
                    <td className="py-3 px-3 text-slate-500">{r.poRef}</td>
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
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`ກວດຮັບເຄື່ອງ — ${selected?.id}`} size="sm">
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['ເລກ GR', selected.id],
                ['ອ້າງອີງ PO', selected.poRef],
                ['ຜູ້ສະໜອງ', selected.supplier],
                ['ວັນທີ', selected.date],
                ['ຈຳນວນລາຍການ', String(selected.items)],
                ['ຜູ້ຮັບ', selected.receivedBy],
              ].map(([k, v]) => (
                <div key={k} className="bg-brand-50 rounded-xl p-3">
                  <p className="text-xs text-slate-400">{k}</p>
                  <p className="font-medium text-slate-700 mt-0.5">{v}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between p-3 bg-brand-700 rounded-xl text-white">
              <span className="text-sm">ມູນຄ່າລວມ</span>
              <span className="font-bold">{formatCurrency(selected.total, 'LAK')}</span>
            </div>
            <div className="flex items-center justify-center">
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
