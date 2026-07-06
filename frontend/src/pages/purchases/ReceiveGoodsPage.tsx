import { useState } from 'react';
import { PackageCheck, Plus, Search, Eye, CheckCircle2, Clock, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/formatters';
import { useAuthStore } from '@/stores/authStore';

type ReceiveStatus = 'PENDING' | 'PARTIAL' | 'RECEIVED';

interface PoItem { productName: string; partsNumber?: string; barcode?: string; qty: number; unitPrice: number; total: number; receivedQty?: number }

interface ReceiveItem {
  id: string;
  poRef: string;
  supplier: string;
  date: string;
  items: PoItem[];
  total: number;
  status: ReceiveStatus;
  receivedBy: string;
  note?: string;
}

const STATUS_MAP: Record<ReceiveStatus, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING:  { label: 'ລໍຖ້າເຄື່ອງເຂົ້າສາງ', color: 'bg-amber-100 text-amber-700',     icon: <Clock size={12} /> },
  PARTIAL:  { label: 'ເຄື່ອງບໍ່ຄົບ',         color: 'bg-blue-100 text-blue-700',      icon: <Clock size={12} /> },
  RECEIVED: { label: 'ກວດເຄື່ອງຄົບແລ້ວ',    color: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle2 size={12} /> },
};

const AVAILABLE_POS = [
  {
    poRef: 'PO-2026-002', supplier: 'NGK Thailand',
    items: [
      { productName: 'ຫົວທຽນ NGK B8ES', partsNumber: 'NGK-B8ES', barcode: '8850004567890', qty: 30, unitPrice: 18000, total: 540000, receivedQty: 0 },
      { productName: 'ຫົວທຽນ NGK CR8E', partsNumber: 'NGK-CR8E', barcode: '8850004567891', qty: 10, unitPrice: 26000, total: 260000, receivedQty: 0 },
    ],
    total: 800000,
  },
  {
    poRef: 'PO-2026-003', supplier: 'Brembo Vietnam',
    items: [
      { productName: 'ຜ້າເບຣກໜ້າ',  partsNumber: 'BRB-FPD-F01', barcode: '8850003456789', qty: 20, unitPrice: 85000,  total: 1700000, receivedQty: 0 },
      { productName: 'ຜ້າເບຣກຫຼັງ', partsNumber: 'BRB-FPD-R01', barcode: '8850003456790', qty: 10, unitPrice: 75000,  total: 750000,  receivedQty: 0 },
      { productName: 'ຈານເບຣກໜ້າ',  partsNumber: 'BRB-DSC-F02', barcode: '8850003456791', qty: 5,  unitPrice: 150000, total: 750000,  receivedQty: 0 },
    ],
    total: 3200000,
  },
  {
    poRef: 'PO-2026-004', supplier: 'ຫ້ອງການ Castrol',
    items: [
      { productName: 'ກ່ອງກອງນໍ້າມັນ Honda', partsNumber: '15400-KYJ-901', barcode: '8850005678901', qty: 30, unitPrice: 22000, total: 660000, receivedQty: 0 },
      { productName: 'ກ່ອງກອງອາກາດ',          partsNumber: 'UF-AIR-001',    barcode: '8850001234568', qty: 15, unitPrice: 56000,  total: 840000, receivedQty: 0 },
    ],
    total: 1500000,
  },
];

const INITIAL: ReceiveItem[] = [
  {
    id: 'GR-001', poRef: 'PO-2026-004', supplier: 'ຫ້ອງການ Castrol', date: '19/06/2026', status: 'RECEIVED', receivedBy: 'Admin User',
    total: 1500000,
    items: [
      { productName: 'ກ່ອງກອງນໍ້າມັນ Honda', partsNumber: '15400-KYJ-901', barcode: '8850005678901', qty: 30, unitPrice: 22000, total: 660000, receivedQty: 30 },
      { productName: 'ກ່ອງກອງອາກາດ',          partsNumber: 'UF-AIR-001',    barcode: '8850001234568', qty: 15, unitPrice: 56000,  total: 840000, receivedQty: 15 },
    ],
  },
  {
    id: 'GR-002', poRef: 'PO-2026-003', supplier: 'Brembo Vietnam', date: '18/06/2026', status: 'PARTIAL', receivedBy: 'ສົມຈິດ',
    total: 3200000,
    items: [
      { productName: 'ຜ້າເບຣກໜ້າ',  partsNumber: 'BRB-FPD-F01', barcode: '8850003456789', qty: 20, unitPrice: 85000,  total: 1700000, receivedQty: 10 },
      { productName: 'ຜ້າເບຣກຫຼັງ', partsNumber: 'BRB-FPD-R01', barcode: '8850003456790', qty: 10, unitPrice: 75000,  total: 750000,  receivedQty: 5  },
      { productName: 'ຈານເບຣກໜ້າ',  partsNumber: 'BRB-DSC-F02', barcode: '8850003456791', qty: 5,  unitPrice: 150000, total: 750000,  receivedQty: 0  },
    ],
  },
  {
    id: 'GR-003', poRef: 'PO-2026-002', supplier: 'NGK Thailand', date: '17/06/2026', status: 'PENDING', receivedBy: '-',
    total: 800000,
    items: [
      { productName: 'ຫົວທຽນ NGK B8ES', partsNumber: 'NGK-B8ES', barcode: '8850004567890', qty: 30, unitPrice: 18000, total: 540000, receivedQty: 0 },
      { productName: 'ຫົວທຽນ NGK CR8E', partsNumber: 'NGK-CR8E', barcode: '8850004567891', qty: 10, unitPrice: 26000, total: 260000, receivedQty: 0 },
    ],
  },
  {
    id: 'GR-004', poRef: 'PO-2026-003', supplier: 'Brembo Vietnam', date: '15/06/2026', status: 'PARTIAL', receivedBy: 'Admin User',
    total: 3200000,
    items: [
      { productName: 'ຜ້າເບຣກໜ້າ',  partsNumber: 'BRB-FPD-F01', barcode: '8850003456789', qty: 20, unitPrice: 85000,  total: 1700000, receivedQty: 15 },
      { productName: 'ຜ້າເບຣກຫຼັງ', partsNumber: 'BRB-FPD-R01', barcode: '8850003456790', qty: 10, unitPrice: 75000,  total: 750000,  receivedQty: 10 },
      { productName: 'ຈານເບຣກໜ້າ',  partsNumber: 'BRB-DSC-F02', barcode: '8850003456791', qty: 5,  unitPrice: 150000, total: 750000,  receivedQty: 2  },
    ],
  },
  {
    id: 'GR-005', poRef: 'PO-2026-004', supplier: 'ຫ້ອງການ Castrol', date: '14/06/2026', status: 'RECEIVED', receivedBy: 'ສົມຈິດ',
    total: 1500000,
    items: [
      { productName: 'ກ່ອງກອງນໍ້າມັນ Honda', partsNumber: '15400-KYJ-901', barcode: '8850005678901', qty: 30, unitPrice: 22000, total: 660000, receivedQty: 30 },
      { productName: 'ກ່ອງກອງອາກາດ',          partsNumber: 'UF-AIR-001',    barcode: '8850001234568', qty: 15, unitPrice: 56000,  total: 840000, receivedQty: 15 },
    ],
  },
];

const fmt = (n: number) => n.toLocaleString('lo-LA', { minimumFractionDigits: 0 });

export default function ReceiveGoodsPage() {
  const currentUser = useAuthStore(s => s.user);
  const currentUserName = currentUser?.name ?? 'Admin User';

  const [records, setRecords]   = useState<ReceiveItem[]>(INITIAL);
  const [search, setSearch]     = useState('');
  const [detail, setDetail]     = useState<ReceiveItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<ReceiveItem | null>(null);

  const [selectedPo, setSelectedPo] = useState('');
  const [receivedBy, setReceivedBy] = useState('');
  const [note, setNote]             = useState('');
  const [date, setDate]             = useState('');
  const [formItems, setFormItems]   = useState<PoItem[]>([]);

  const filtered = records.filter(r =>
    r.id.toLowerCase().includes(search.toLowerCase()) ||
    r.supplier.toLowerCase().includes(search.toLowerCase()) ||
    r.poRef.toLowerCase().includes(search.toLowerCase())
  );

  const counts = {
    pending:  records.filter(r => r.status === 'PENDING').length,
    partial:  records.filter(r => r.status === 'PARTIAL').length,
    received: records.filter(r => r.status === 'RECEIVED').length,
  };

  const poData = AVAILABLE_POS.find(p => p.poRef === selectedPo) ?? null;

  const handlePoSelect = (poRef: string, fallbackItems?: PoItem[]) => {
    setSelectedPo(poRef);
    const po = AVAILABLE_POS.find(p => p.poRef === poRef);
    if (po) {
      setFormItems(po.items.map(i => ({ ...i, receivedQty: 0 })));
    } else if (fallbackItems && fallbackItems.length > 0) {
      setFormItems(fallbackItems.map(i => ({ ...i, receivedQty: i.receivedQty ?? 0 })));
    } else {
      setFormItems([]);
    }
  };

  const setItemReceivedQty = (idx: number, val: number) => {
    setFormItems(prev => prev.map((it, i) => i === idx ? { ...it, receivedQty: Math.max(0, Math.min(val, it.qty)) } : it));
  };

  const getItemStatus = (item: PoItem) => {
    const r = item.receivedQty ?? 0;
    if (r === 0) return { label: 'ຍັງບໍ່ໄດ້ຮັບ', color: 'bg-slate-100 text-slate-500' };
    if (r < item.qty) return { label: 'ບໍ່ຄົບ', color: 'bg-blue-100 text-blue-600' };
    return { label: 'ຄົບ', color: 'bg-emerald-100 text-emerald-600' };
  };

  const openCreate = () => {
    setEditItem(null); setSelectedPo(''); setFormItems([]); setReceivedBy(currentUserName); setNote(''); setDate('');
    setFormOpen(true);
  };

  const openEdit = (r: ReceiveItem) => {
    setEditItem(r);
    setReceivedBy(r.receivedBy);
    setNote(r.note ?? '');
    setDate(r.date);
    handlePoSelect(r.poRef, r.items);
    setFormOpen(true);
  };

  const openReceive = (r: ReceiveItem) => {
    setEditItem(r);
    setReceivedBy(currentUserName);
    setNote('');
    setDate('');
    handlePoSelect(r.poRef, r.items);
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!selectedPo) { toast.error('ກະລຸນາເລືອກ PO'); return; }
    const po = AVAILABLE_POS.find(p => p.poRef === selectedPo);
    const today = new Date().toLocaleDateString('en-GB');
    const savedItems = formItems.length > 0 ? formItems : (po?.items ?? []);
    const total = savedItems.reduce((s, i) => s + i.total, 0);

    if (editItem) {
      setRecords(prev => prev.map(r => r.id === editItem.id ? {
        ...r, poRef: selectedPo, supplier: po?.supplier ?? r.supplier,
        date: date || r.date, items: savedItems, total,
        receivedBy: receivedBy || '-', note,
      } : r));
      toast.success('ແກ້ໄຂສຳເລັດ');
    } else {
      if (!po) { toast.error('ບໍ່ພົບ PO'); return; }
      setRecords(prev => [{
        id: `GR-${String(prev.length + 1).padStart(3, '0')}`,
        poRef: selectedPo, supplier: po.supplier, date: date || today,
        items: savedItems, total, status: 'PENDING',
        receivedBy: receivedBy || '-', note,
      }, ...prev]);
      toast.success('ເພີ່ມລາຍການສຳເລັດ');
    }
    setFormOpen(false);
  };

  const handleDelete = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
    toast.success('ລົບສຳເລັດ');
  };

  const updateStatus = (id: string, status: ReceiveStatus) => {
    setRecords(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    setDetail(prev => prev && prev.id === id ? { ...prev, status } : prev);
    toast.success(`ອັບເດດ: ${STATUS_MAP[status].label}`);
  };

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-50"><Clock size={20} className="text-amber-500" /></div>
          <div>
            <p className="text-xs text-slate-400">ລໍຖ້າເຄື່ອງເຂົ້າສາງ</p>
            <p className="text-2xl font-bold text-amber-500">{counts.pending}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-50"><PackageCheck size={20} className="text-blue-500" /></div>
          <div>
            <p className="text-xs text-slate-400">ເຄື່ອງບໍ່ຄົບ</p>
            <p className="text-2xl font-bold text-blue-500">{counts.partial}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-50"><CheckCircle2 size={20} className="text-emerald-500" /></div>
          <div>
            <p className="text-xs text-slate-400">ກວດເຄື່ອງຄົບແລ້ວ</p>
            <p className="text-2xl font-bold text-emerald-500">{counts.received}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="relative max-w-xs w-full">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="ຄົ້ນຫາ GR, ຜູ້ສະໜອງ, PO..." className="input-field pl-9 w-full" />
          </div>
          <Button variant="primary" onClick={openCreate}>
            <Plus size={15} className="mr-1" /> ກວດຮັບເຄື່ອງ
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-medium">ເລກ GR</th>
                <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-medium">ອ້າງອີງ PO</th>
                <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-medium">ຜູ້ສະໜອງ</th>
                <th className="text-center py-2.5 px-3 text-xs text-slate-500 font-medium">ວັນທີ</th>
                <th className="text-center py-2.5 px-3 text-xs text-slate-500 font-medium">ສະຖານະ</th>
                <th className="py-2.5 px-3 text-xs text-slate-500 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center py-10 text-slate-400">ບໍ່ພົບຂໍ້ມູນ</td></tr>
              )}
              {filtered.map(r => {
                const s = STATUS_MAP[r.status];
                return (
                  <tr key={r.id} onClick={() => setDetail(r)} className="hover:bg-slate-50/60 transition-colors cursor-pointer">
                    <td className="py-3 px-3 font-mono font-semibold text-brand-600">{r.id}</td>
                    <td className="py-3 px-3 text-slate-500 text-xs">{r.poRef}</td>
                    <td className="py-3 px-3 font-medium text-slate-700">{r.supplier}</td>
                    <td className="py-3 px-3 text-center text-slate-500 text-xs">{r.date}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium', s.color)}>
                        {s.icon}{s.label}
                      </span>
                    </td>
                    <td className="py-3 px-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => r.status !== 'RECEIVED' && openReceive(r)}
                          disabled={r.status === 'RECEIVED'}
                          className={cn('p-1.5 rounded-lg transition-colors', r.status !== 'RECEIVED' ? 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50' : 'text-slate-200 cursor-not-allowed')}
                          title="ກວດຮັບເຄື່ອງ"
                        >
                          <PackageCheck size={15} />
                        </button>
                        <button onClick={() => setDetail(r)} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors" title="ລາຍລະອຽດ">
                          <Eye size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        size="2xl"
        title={editItem ? `ແກ້ໄຂ ${editItem.id}` : 'ກວດຮັບເຄື່ອງໃໝ່'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setFormOpen(false)}>ຍົກເລີກ</Button>
            <Button variant="primary" onClick={handleSave}>ບັນທຶກ</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">ອ້າງອີງ PO <span className="text-red-500">*</span></label>
              <select className="input-field" value={selectedPo} onChange={e => handlePoSelect(e.target.value)}>
                <option value="">— ເລືອກ PO —</option>
                {selectedPo && !AVAILABLE_POS.find(p => p.poRef === selectedPo) && (
                  <option value={selectedPo}>{selectedPo}</option>
                )}
                {AVAILABLE_POS.map(p => (
                  <option key={p.poRef} value={p.poRef}>{p.poRef} — {p.supplier}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">ວັນທີ</label>
              <input type="date" className="input-field" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label className="label">ຜູ້ຮັບ</label>
              <input className="input-field bg-slate-50 text-slate-500 cursor-not-allowed" value={receivedBy} readOnly />
            </div>
          </div>

          {poData && (
            <div className="px-3 py-2.5 bg-slate-50 rounded-xl flex items-center gap-2 text-sm">
              <span className="text-slate-400 text-xs">ຜູ້ສະໜອງ:</span>
              <span className="font-semibold text-slate-700">{poData.supplier}</span>
            </div>
          )}

          {formItems.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs text-slate-400 font-medium">ລາຍການສິນຄ້າ ({formItems.length} ລາຍການ)</p>
              <div className="border border-slate-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="py-2 px-3 text-left text-xs text-slate-400 font-medium">ຊື່ສິນຄ້າ</th>
                      <th className="py-2 px-3 text-left text-xs text-slate-400 font-medium">Barcode</th>
                      <th className="py-2 px-3 text-right text-xs text-slate-400 font-medium">ຈຳນວນ</th>
                      <th className="py-2 px-3 text-center text-xs text-slate-400 font-medium">ຈຳນວນອາໄຫຼ່ທີ່ເຂົ້າມາ</th>
                      <th className="py-2 px-3 text-center text-xs text-slate-400 font-medium">ສະຖານະ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {formItems.map((item, idx) => {
                      const st = getItemStatus(item);
                      return (
                        <tr key={idx} className="hover:bg-slate-50/60">
                          <td className="py-2 px-3 text-slate-700">{item.productName}</td>
                          <td className="py-2 px-3">
                            <input
                              className="input-field font-mono text-xs w-36"
                              value={item.barcode ?? ''}
                              onChange={e => setFormItems(prev => prev.map((it, i) => i === idx ? { ...it, barcode: e.target.value } : it))}
                              placeholder="Barcode"
                            />
                          </td>
                          <td className="py-2 px-3 text-right text-slate-500">{item.qty}</td>
                          <td className="py-2 px-3">
                            <input
                              type="number" min={0} max={item.qty}
                              value={item.receivedQty ?? 0}
                              onChange={e => setItemReceivedQty(idx, Number(e.target.value))}
                              className="input-field text-center w-20 mx-auto block"
                            />
                          </td>
                          <td className="py-2 px-3 text-center">
                            <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', st.color)}>{st.label}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div>
            <label className="label">ໝາຍເຫດ</label>
            <textarea className="input-field min-h-[70px] resize-none" placeholder="ໝາຍເຫດ (ທາງເລືອກ)" value={note} onChange={e => setNote(e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        size="2xl"
        title={detail ? `ລາຍລະອຽດ ${detail.id}` : ''}
        footer={
          detail && detail.status !== 'RECEIVED' ? (
            <div className="flex gap-2 w-full">
              {detail.status === 'PENDING' && (
                <button onClick={() => updateStatus(detail.id, 'PARTIAL')}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
                  ເຄື່ອງບໍ່ຄົບ
                </button>
              )}
              <button onClick={() => updateStatus(detail.id, 'RECEIVED')}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors">
                ກວດເຄື່ອງຄົບແລ້ວ ✓
              </button>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setDetail(null)}>ປິດ</Button>
          )
        }
      >
        {detail && (
          <div className="space-y-4">
            {/* Header row */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">ອ້າງອີງ PO</label>
                <div className="input-field bg-slate-50 text-slate-600">{detail.poRef}</div>
              </div>
              <div>
                <label className="label">ວັນທີ</label>
                <div className="input-field bg-slate-50 text-slate-600">{detail.date}</div>
              </div>
              <div>
                <label className="label">ຜູ້ຮັບ</label>
                <div className="input-field bg-slate-50 text-slate-600">{detail.receivedBy}</div>
              </div>
            </div>

            {/* Supplier */}
            <div className="px-3 py-2.5 bg-slate-50 rounded-xl flex items-center gap-2 text-sm">
              <span className="text-slate-400 text-xs">ຜູ້ສະໜອງ:</span>
              <span className="font-semibold text-slate-700">{detail.supplier}</span>
              <span className={cn('ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', STATUS_MAP[detail.status].color)}>
                {STATUS_MAP[detail.status].icon}{STATUS_MAP[detail.status].label}
              </span>
            </div>

            {/* Items table */}
            {detail.items.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs text-slate-400 font-medium">ລາຍການສິນຄ້າ ({detail.items.length} ລາຍການ)</p>
                <div className="border border-slate-100 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="py-2 px-3 text-left text-xs text-slate-400 font-medium">ຊື່ສິນຄ້າ</th>
                        <th className="py-2 px-3 text-left text-xs text-slate-400 font-medium">Barcode</th>
                        <th className="py-2 px-3 text-right text-xs text-slate-400 font-medium">ຈຳນວນ</th>
                        <th className="py-2 px-3 text-center text-xs text-slate-400 font-medium">ຈຳນວນອາໄຫຼ່ທີ່ເຂົ້າມາ</th>
                        <th className="py-2 px-3 text-center text-xs text-slate-400 font-medium">ສະຖານະ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {detail.items.map((item, idx) => {
                        const r = item.receivedQty ?? 0;
                        const st = r === 0
                          ? { label: 'ຍັງບໍ່ໄດ້ຮັບ', color: 'bg-slate-100 text-slate-500' }
                          : r < item.qty
                          ? { label: 'ບໍ່ຄົບ', color: 'bg-blue-100 text-blue-600' }
                          : { label: 'ຄົບ', color: 'bg-emerald-100 text-emerald-600' };
                        return (
                          <tr key={idx} className="hover:bg-slate-50/60">
                            <td className="py-2.5 px-3 font-medium text-slate-700">{item.productName}</td>
                            <td className="py-2.5 px-3 text-xs text-slate-400 font-mono">{item.barcode || '-'}</td>
                            <td className="py-2.5 px-3 text-right text-slate-500">{item.qty}</td>
                            <td className="py-2.5 px-3 text-center font-medium text-slate-700">{r}</td>
                            <td className="py-2.5 px-3 text-center">
                              <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', st.color)}>{st.label}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
