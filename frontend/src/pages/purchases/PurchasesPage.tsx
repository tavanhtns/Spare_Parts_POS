import { useState } from 'react';
import { Eye, Plus, ShoppingCart, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import PurchaseOrderForm from './components/PurchaseOrderForm';
import PurchaseDetailModal from './components/PurchaseDetailModal';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PurchaseOrder = any;

const STATUS_LABELS: Record<string, string> = {
  PENDING:   'ລໍຖ້າເຄື່ອງເຂົ້າສາງ',
  PARTIAL:   'ເຄື່ອງບໍ່ຄົບ',
  RECEIVED:  'ກວດເຄື່ອງຄົບແລ້ວ',
  DRAFT:     'ລໍຖ້າເຄື່ອງເຂົ້າສາງ',
  ORDERED:   'ລໍຖ້າເຄື່ອງເຂົ້າສາງ',
  CANCELLED: 'ຍົກເລີກ',
};

const STATUS_VARIANT: Record<string, 'default' | 'info' | 'warning' | 'success' | 'danger'> = {
  PENDING:   'warning',
  PARTIAL:   'info',
  RECEIVED:  'success',
  DRAFT:     'warning',
  ORDERED:   'warning',
  CANCELLED: 'danger',
};

const STATUS_FILTERS = [
  { key: 'ALL',      label: 'ທັງໝົດ' },
  { key: 'PENDING',  label: 'ລໍຖ້າເຄື່ອງເຂົ້າສາງ' },
  { key: 'PARTIAL',  label: 'ເຄື່ອງບໍ່ຄົບ' },
  { key: 'RECEIVED', label: 'ກວດເຄື່ອງຄົບແລ້ວ' },
];

const MOCK_POS: PurchaseOrder[] = [
  {
    poId: 'po1', poNo: 'PO-2026-001', tenantId: 't1', supplierId: 's1', supplierName: 'ຫ້ອງການ Castrol',
    status: 'RECEIVED', subtotal: 2500000, total: 2500000, userId: 'u1',
    createdAt: '2026-06-10T08:00:00Z', updatedAt: '2026-06-12T10:00:00Z',
    items: [
      { itemId: 'i1', productSku: 'OIL-10W40', productName: 'ນໍ້າມັນ 10W40 1L',   partsNumber: 'CST-10W40-1L', qty: 20, unitPrice: 35000,  total: 700000 },
      { itemId: 'i2', productSku: 'OIL-5W30',  productName: 'ນໍ້າມັນ 5W30 4L',    partsNumber: 'CST-5W30-4L',  qty: 15, unitPrice: 120000, total: 1800000 },
    ],
  },
  {
    poId: 'po2', poNo: 'PO-2026-002', tenantId: 't1', supplierId: 's2', supplierName: 'NGK Thailand',
    status: 'PENDING', subtotal: 800000, total: 800000, userId: 'u1',
    createdAt: '2026-06-15T09:00:00Z', updatedAt: '2026-06-15T09:00:00Z',
    items: [
      { itemId: 'i3', productSku: 'SPK-NGK-01', productName: 'ຫົວທຽນ NGK B8ES',  partsNumber: 'NGK-B8ES',  qty: 30, unitPrice: 18000, total: 540000 },
      { itemId: 'i4', productSku: 'SPK-NGK-02', productName: 'ຫົວທຽນ NGK CR8E',  partsNumber: 'NGK-CR8E',  qty: 10, unitPrice: 26000, total: 260000 },
    ],
  },
  {
    poId: 'po3', poNo: 'PO-2026-003', tenantId: 't1', supplierId: 's3', supplierName: 'Brembo Vietnam',
    status: 'PARTIAL', subtotal: 3200000, total: 3200000, userId: 'u1',
    createdAt: '2026-06-18T07:00:00Z', updatedAt: '2026-06-19T08:00:00Z',
    items: [
      { itemId: 'i5', productSku: 'BRK-PAD-F', productName: 'ຜ້າເບຣກໜ້າ',       partsNumber: 'BRB-FPD-F01', qty: 20, unitPrice: 85000,  total: 1700000 },
      { itemId: 'i6', productSku: 'BRK-PAD-R', productName: 'ຜ້າເບຣກຫຼັງ',      partsNumber: 'BRB-FPD-R01', qty: 10, unitPrice: 75000,  total: 750000  },
      { itemId: 'i7', productSku: 'BRK-DSC-F', productName: 'ຈານເບຣກໜ້າ',       partsNumber: 'BRB-DSC-F02', qty: 5,  unitPrice: 150000, total: 750000  },
    ],
  },
  {
    poId: 'po4', poNo: 'PO-2026-004', tenantId: 't1', supplierId: 's1', supplierName: 'ຫ້ອງການ Castrol',
    status: 'PENDING', subtotal: 1500000, total: 1500000, userId: 'u1',
    createdAt: '2026-06-19T10:00:00Z', updatedAt: '2026-06-19T10:00:00Z',
    items: [
      { itemId: 'i8', productSku: 'FLT-OIL-02', productName: 'ກ່ອງກອງນໍ້າມັນ Honda', partsNumber: '15400-KYJ-901', qty: 30, unitPrice: 22000, total: 660000 },
      { itemId: 'i9', productSku: 'FLT-AIR-01', productName: 'ກ່ອງກອງອາກາດ',          partsNumber: 'UF-AIR-001',    qty: 15, unitPrice: 56000, total: 840000 },
    ],
  },
];

const fmt = (n: number) =>
  n.toLocaleString('lo-LA', { minimumFractionDigits: 0 });

export default function PurchasesPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>(MOCK_POS);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [formOpen, setFormOpen]   = useState(false);
  const [editPo, setEditPo]       = useState<PurchaseOrder | null>(null);
  const [detailPo, setDetailPo]   = useState<PurchaseOrder | null>(null);

  const filtered = orders.filter(po => {
    const matchStatus = selectedStatus === 'ALL' || po.status === selectedStatus;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      po.poNo.toLowerCase().includes(q) ||
      po.supplierName.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const handleSave = (po: PurchaseOrder) => {
    setOrders(prev => {
      const exists = prev.find(o => o.poId === po.poId);
      if (exists) return prev.map(o => (o.poId === po.poId ? po : o));
      return [po, ...prev];
    });
  };

  const handleDelete = (poId: string) => {
    setOrders(prev => prev.filter(o => o.poId !== poId));
  };

  const handleUpdateStatus = (poId: string, status: string) => {
    setOrders(prev =>
      prev.map(o =>
        o.poId === poId
          ? { ...o, status: status as PurchaseOrder['status'], updatedAt: new Date().toISOString() }
          : o
      )
    );
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
            <ShoppingCart size={20} className="text-brand-700" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">ໃບສັ່ງຊື້</h1>
            <p className="text-xs text-slate-400">ຈັດການໃບສັ່ງຊື້ສິນຄ້າ</p>
          </div>
        </div>
        <Button variant="primary" onClick={() => { setEditPo(null); setFormOpen(true); }}>
          <Plus size={16} className="mr-1.5" />
          ສ້າງໃບສັ່ງຊື້
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setSelectedStatus(f.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                selectedStatus === f.key
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-brand-400'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <input
          className="input-field max-w-sm"
          placeholder="ຄົ້ນຫາ PO No. ຫຼື ຜູ້ສະໜອງ…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/40">
                <th className="py-3 px-4 text-left text-slate-500 font-medium">PO No.</th>
                <th className="py-3 px-4 text-left text-slate-500 font-medium">ວັນທີ</th>
                <th className="py-3 px-4 text-left text-slate-500 font-medium">ຜູ້ສະໜອງ</th>
                <th className="py-3 px-4 text-right text-slate-500 font-medium">ຍອດລວມ (₭)</th>
                <th className="py-3 px-4 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    ບໍ່ພົບຂໍ້ມູນ
                  </td>
                </tr>
              )}
              {filtered.map(po => (
                <tr
                  key={po.poId}
                  onClick={() => setDetailPo(po)}
                  className="border-b border-brand-50 hover:bg-brand-50/50 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4 font-mono font-semibold text-brand-700">{po.poNo}</td>
                  <td className="py-3 px-4 text-xs text-slate-400">
                    {po.createdAt ? new Date(po.createdAt).toLocaleDateString('lo-LA') : '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{po.supplierName}</td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700">
                    {fmt(po.total ?? 0)}
                  </td>
                  <td className="py-3 px-4" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setDetailPo(po)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                        title="ເບິ່ງລາຍລະອຽດ"
                      >
                        <Eye size={15} />
                      </button>
                      {po.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => { setEditPo(po); setFormOpen(true); }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="ແກ້ໄຂ"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(po.poId)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            title="ລົບ"
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PurchaseOrderForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditPo(null); }}
        onSave={handleSave}
        editPo={editPo}
      />

      <PurchaseDetailModal
        open={detailPo !== null}
        onClose={() => setDetailPo(null)}
        po={detailPo}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
