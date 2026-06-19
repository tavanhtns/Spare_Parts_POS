import { useState } from 'react';
import { Plus, Search, Eye } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import type { PurchaseOrder } from '@pos/shared';

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'ຮ່າງ',
  ORDERED: 'ສັ່ງແລ້ວ',
  PARTIAL: 'ຮັບບາງສ່ວນ',
  RECEIVED: 'ຮັບຄົບ',
  CANCELLED: 'ຍົກເລີກ',
};

const STATUS_VARIANT: Record<string, 'default' | 'info' | 'warning' | 'success' | 'danger'> = {
  DRAFT: 'default',
  ORDERED: 'info',
  PARTIAL: 'warning',
  RECEIVED: 'success',
  CANCELLED: 'danger',
};

const MOCK_POS: PurchaseOrder[] = [
  { poId: 'po1', poNo: 'PO-2026-001', tenantId: 't1', supplierId: 's1', supplierName: 'ຫ້ອງການ Castrol', status: 'RECEIVED', items: [], subtotal: 2500000, vatAmount: 250000, total: 2750000, userId: 'u1', createdAt: '2026-06-10T08:00:00Z', updatedAt: '2026-06-12T10:00:00Z' },
  { poId: 'po2', poNo: 'PO-2026-002', tenantId: 't1', supplierId: 's2', supplierName: 'NGK Thailand', status: 'ORDERED', items: [], subtotal: 800000, vatAmount: 80000, total: 880000, userId: 'u1', createdAt: '2026-06-15T09:00:00Z', updatedAt: '2026-06-15T09:00:00Z' },
  { poId: 'po3', poNo: 'PO-2026-003', tenantId: 't1', supplierId: 's3', supplierName: 'Brembo Vietnam', status: 'PARTIAL', items: [], subtotal: 3200000, vatAmount: 320000, total: 3520000, userId: 'u1', createdAt: '2026-06-18T07:00:00Z', updatedAt: '2026-06-19T08:00:00Z' },
  { poId: 'po4', poNo: 'PO-2026-004', tenantId: 't1', supplierId: 's1', supplierName: 'ຫ້ອງການ Castrol', status: 'DRAFT', items: [], subtotal: 1500000, vatAmount: 150000, total: 1650000, userId: 'u1', createdAt: '2026-06-19T10:00:00Z', updatedAt: '2026-06-19T10:00:00Z' },
];

export default function PurchasesPage() {
  const [search, setSearch] = useState('');
  const { currency } = useSettingsStore();

  const filtered = MOCK_POS.filter(
    (p) =>
      p.poNo.toLowerCase().includes(search.toLowerCase()) ||
      p.supplierName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center justify-between">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="ຄົ້ນຫາ PO No, ຜູ້ສະໜອງ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>
        <Button size="sm">
          <Plus size={16} /> ສ້າງໃບສັ່ງຊື້
        </Button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-100">
              <th className="text-left text-xs font-medium text-slate-500 p-3">PO No.</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ຜູ້ສະໜອງ</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ວັນທີ</th>
              <th className="text-right text-xs font-medium text-slate-500 p-3">ຍອດ</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ສະຖານະ</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((po) => (
              <tr key={po.poId} className="border-b border-brand-50 hover:bg-brand-50/50 transition-colors">
                <td className="p-3 text-xs font-mono text-brand-700 font-semibold">{po.poNo}</td>
                <td className="p-3 text-sm text-slate-700">{po.supplierName}</td>
                <td className="p-3 text-xs text-slate-500">{formatDate(po.createdAt)}</td>
                <td className="p-3 text-right font-semibold text-brand-700">{formatCurrency(po.total, currency)}</td>
                <td className="p-3">
                  <Badge variant={STATUS_VARIANT[po.status]}>
                    {STATUS_LABELS[po.status]}
                  </Badge>
                </td>
                <td className="p-3">
                  <button className="text-brand-500 hover:text-brand-700 p-1 rounded-lg hover:bg-brand-50 transition-colors">
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
