import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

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

const fmt = (n: number) =>
  n.toLocaleString('lo-LA', { minimumFractionDigits: 0 });

interface Props {
  open: boolean;
  onClose: () => void;
  po: PurchaseOrder | null;
  onUpdateStatus: (poId: string, status: string) => void;
}

export default function PurchaseDetailModal({ open, onClose, po, onUpdateStatus }: Props) {
  if (!po) return null;

  const handleStatus = (newStatus: string) => {
    onUpdateStatus(po.poId, newStatus);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} size="2xl" title="ລາຍລະອຽດໃບສັ່ງຊື້">
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="card p-4 flex flex-col gap-1">
            <span className="text-xs text-slate-400">ເລກທີໃບສັ່ງຊື້</span>
            <span className="font-mono text-xl font-bold text-brand-700">{po.poNo}</span>
            <div className="mt-1">
              <Badge variant={STATUS_VARIANT[po.status] ?? 'default'}>
                {STATUS_LABELS[po.status] ?? po.status}
              </Badge>
            </div>
          </div>
          <div className="card p-4 flex flex-col gap-3">
            <div>
              <span className="text-xs text-slate-400">ຜູ້ສະໜອງ</span>
              <p className="font-semibold text-slate-700">{po.supplierName}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400">ວັນທີ</span>
              <p className="text-slate-700">
                {po.createdAt ? new Date(po.createdAt).toLocaleDateString('lo-LA') : '-'}
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-2 px-3 text-left text-xs text-slate-400 font-medium w-8">#</th>
                <th className="py-2 px-3 text-left text-xs text-slate-400 font-medium">ຊື່ສິນຄ້າ</th>
                <th className="py-2 px-3 text-left text-xs text-slate-400 font-medium">Parts No.</th>
                <th className="py-2 px-3 text-left text-xs text-slate-400 font-medium">Barcode</th>
                <th className="py-2 px-3 text-right text-xs text-slate-400 font-medium">ຈຳນວນ</th>
                <th className="py-2 px-3 text-right text-xs text-slate-400 font-medium">ລາຄາຊື້ (₭)</th>
                <th className="py-2 px-3 text-right text-xs text-slate-400 font-medium">ລວມ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(po.items ?? []).length === 0 && (
                <tr><td colSpan={7} className="py-8 text-center text-sm text-slate-400">ບໍ່ມີລາຍການ</td></tr>
              )}
              {(po.items ?? []).map((item: any, idx: number) => (
                <tr key={item.itemId ?? idx} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-2.5 px-3 text-xs text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-700">{item.productName}</td>
                  <td className="py-2.5 px-3 text-xs text-slate-500 font-mono">{item.partsNumber || '-'}</td>
                  <td className="py-2.5 px-3 text-xs text-slate-400 font-mono">{item.barcode || '-'}</td>
                  <td className="py-2.5 px-3 text-right text-slate-600">{item.qty}</td>
                  <td className="py-2.5 px-3 text-right text-slate-600">{fmt(item.unitPrice)}</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-emerald-600">{fmt(item.total)} ₭</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <div className="w-72 text-sm">
            <div className="flex justify-between font-bold text-brand-600 text-base">
              <span>ລວມທັງໝົດ</span>
              <span>{fmt(po.total ?? 0)} ₭</span>
            </div>
          </div>
        </div>

        {po.note && (
          <div className="card p-4">
            <p className="text-xs text-slate-400 mb-1">ໝາຍເຫດ</p>
            <p className="text-slate-700 text-sm whitespace-pre-wrap">{po.note}</p>
          </div>
        )}

      </div>

      <div slot="footer" className="flex justify-end pt-4 border-t border-slate-100">
        <Button variant="secondary" onClick={onClose}>ປິດ</Button>
      </div>
    </Modal>
  );
}
