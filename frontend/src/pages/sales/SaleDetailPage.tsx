import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, Clock, Banknote, Receipt, CheckCircle2,
  XCircle, RefreshCcw, ShoppingBag, Printer,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';

type PaymentMethod = 'CASH' | 'TRANSFER' | 'QR' | 'SPLIT';
type SaleStatus    = 'COMPLETED' | 'VOIDED' | 'REFUNDED';

interface SaleItem { name: string; qty: number; price: number; }
interface Sale {
  id: string; invoiceNo: string; date: string; time: string;
  customer: string; cashier: string;
  items: SaleItem[];
  subtotal: number; vat: number; total: number;
  payment: PaymentMethod; status: SaleStatus;
}

const MOCK_SALES: Sale[] = [
  { id: '1', invoiceNo: 'INV-001045', date: '2026-06-19', time: '15:27', customer: 'ທ. ສົມໃຈ', cashier: 'ແອດມິນ', items: [{ name: 'ຫົວທຽນ NGK B8ES', qty: 2, price: 50000 }, { name: 'ນໍ້າມັນ 10W40', qty: 1, price: 120000 }], subtotal: 220000, vat: 22000, total: 242000, payment: 'CASH', status: 'COMPLETED' },
  { id: '2', invoiceNo: 'INV-001044', date: '2026-06-19', time: '13:10', customer: 'ນ. ມາລີ', cashier: 'ແອດມິນ', items: [{ name: 'ຜ້າເບຣກໜ້າ', qty: 1, price: 250000 }], subtotal: 250000, vat: 25000, total: 275000, payment: 'TRANSFER', status: 'COMPLETED' },
  { id: '3', invoiceNo: 'INV-001043', date: '2026-06-19', time: '10:45', customer: 'ທ. ວິໄລ', cashier: 'ຄ້າຂາຍ 1', items: [{ name: 'ກ່ອງກອງອາກາດ', qty: 1, price: 85000 }, { name: 'ກ່ອງກອງນໍ້າມັນ', qty: 1, price: 45000 }, { name: 'ຫົວທຽນ NGK B8ES', qty: 4, price: 50000 }], subtotal: 330000, vat: 33000, total: 363000, payment: 'QR', status: 'COMPLETED' },
  { id: '4', invoiceNo: 'INV-001042', date: '2026-06-18', time: '16:30', customer: 'ທ. ບຸນມີ', cashier: 'ຄ້າຂາຍ 1', items: [{ name: 'ສາຍພານ Fan', qty: 1, price: 95000 }], subtotal: 95000, vat: 9500, total: 104500, payment: 'CASH', status: 'VOIDED' },
  { id: '5', invoiceNo: 'INV-001041', date: '2026-06-18', time: '11:20', customer: 'ທ. ສົມພອນ', cashier: 'ແອດມິນ', items: [{ name: 'ນໍ້າມັນ 10W40', qty: 3, price: 120000 }, { name: 'ຜ້າເບຣກໜ້າ', qty: 2, price: 250000 }], subtotal: 860000, vat: 86000, total: 946000, payment: 'TRANSFER', status: 'COMPLETED' },
  { id: '6', invoiceNo: 'INV-001040', date: '2026-06-17', time: '09:15', customer: 'ນ. ສຸດາ', cashier: 'ຄ້າຂາຍ 1', items: [{ name: 'ຄລັດສ໌ຈານ', qty: 1, price: 180000 }], subtotal: 180000, vat: 18000, total: 198000, payment: 'CASH', status: 'REFUNDED' },
  { id: '7', invoiceNo: 'INV-001039', date: '2026-06-17', time: '14:50', customer: 'ທ. ລໍາໄພ', cashier: 'ແອດມິນ', items: [{ name: 'ຝາຣາດຽເຕີ', qty: 2, price: 35000 }, { name: 'ຫົວທຽນ NGK B8ES', qty: 1, price: 50000 }], subtotal: 120000, vat: 12000, total: 132000, payment: 'QR', status: 'COMPLETED' },
];

const PAYMENT_LABEL: Record<string, string> = { CASH: 'ເງິນສົດ', TRANSFER: 'ໂອນ', QR: 'QR', SPLIT: 'ປະສົມ' };
const STATUS_LABEL: Record<SaleStatus, string> = { COMPLETED: 'ສຳເລັດ', VOIDED: 'ຍົກເລີກ', REFUNDED: 'ຄືນເງິນ' };
const STATUS_COLOR: Record<SaleStatus, string> = {
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  VOIDED:    'bg-red-50 text-red-600 border-red-200',
  REFUNDED:  'bg-amber-50 text-amber-700 border-amber-200',
};
const STATUS_ICON: Record<SaleStatus, React.ReactNode> = {
  COMPLETED: <CheckCircle2 size={16} />,
  VOIDED:    <XCircle size={16} />,
  REFUNDED:  <RefreshCcw size={16} />,
};

export default function SaleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currency } = useSettingsStore();

  const sale = MOCK_SALES.find((s) => s.id === id);

  if (!sale) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-slate-400">ບໍ່ພົບລາຍການຂາຍນີ້</p>
        <Button variant="secondary" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} /> ກັບຄືນ
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-slate-400 hover:text-brand-700 transition-colors">
          <ArrowLeft size={15} />
          <span>ປະຫວັດການຂາຍ</span>
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700 font-medium">{sale.invoiceNo}</span>
      </div>

      {/* Hero */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center flex-shrink-0 border border-brand-100">
              <Receipt size={26} className="text-brand-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">{sale.invoiceNo}</h1>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className={cn('flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border', STATUS_COLOR[sale.status])}>
                  {STATUS_ICON[sale.status]}
                  {STATUS_LABEL[sale.status]}
                </span>
                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                  {PAYMENT_LABEL[sale.payment]}
                </span>
              </div>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer size={14} /> ພິມໃບບິນ
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mt-5 pt-4 border-t border-brand-50">
          <div>
            <p className="text-xs text-slate-400 mb-0.5">ວັນທີ / ເວລາ</p>
            <p className="text-sm font-semibold text-slate-700">{sale.date}</p>
            <p className="text-xs text-slate-400">{sale.time}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">ລູກຄ້າ</p>
            <p className="text-sm font-semibold text-slate-700">{sale.customer}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">ພະນັກງານ</p>
            <p className="text-sm font-semibold text-slate-700">{sale.cashier}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-0.5">ຍອດລວມ</p>
            <p className="text-base font-bold text-brand-700">{formatCurrency(sale.total, currency)}</p>
          </div>
        </div>
      </div>

      {/* Body: 1/3 + 2/3 */}
      <div className="grid grid-cols-3 gap-4">

        {/* Left: summary */}
        <div className="space-y-3">
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">ສະຫຼຸບ</h3>
            {[
              { icon: <User size={14}/>,     label: 'ລູກຄ້າ',     value: sale.customer },
              { icon: <Clock size={14}/>,    label: 'ເວລາ',        value: `${sale.date} ${sale.time}` },
              { icon: <User size={14}/>,     label: 'ພະນັກງານ',   value: sale.cashier },
              { icon: <Banknote size={14}/>, label: 'ວິທີຊຳລະ',   value: PAYMENT_LABEL[sale.payment] },
              { icon: <ShoppingBag size={14}/>, label: 'ຈຳນວນລາຍການ', value: `${sale.items.length} ລາຍການ` },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-start gap-2.5">
                <span className="text-slate-400 mt-0.5 flex-shrink-0">{icon}</span>
                <div>
                  <p className="text-[10px] text-slate-400">{label}</p>
                  <p className="text-xs font-medium text-slate-700">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Price summary card */}
          <div className="card p-4 space-y-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">ສະຫຼຸບລາຄາ</h3>
            <div className="flex justify-between text-sm text-slate-500">
              <span>ລວມຍອດ</span>
              <span>{formatCurrency(sale.subtotal, currency)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>ອາກອນ 10%</span>
              <span>{formatCurrency(sale.vat, currency)}</span>
            </div>
            <div className="flex justify-between font-bold text-brand-700 text-base pt-2 border-t border-slate-100">
              <span>ຍອດລວມ</span>
              <span>{formatCurrency(sale.total, currency)}</span>
            </div>
          </div>
        </div>

        {/* Right: items table */}
        <div className="col-span-2 card overflow-hidden">
          <div className="px-5 py-4 border-b border-brand-50">
            <h3 className="text-sm font-semibold text-slate-700">ລາຍການສິນຄ້າ</h3>
          </div>
          <div className="p-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-xs font-semibold text-slate-400 pb-2.5">#</th>
                  <th className="text-left text-xs font-semibold text-slate-400 pb-2.5">ຊື່ສິນຄ້າ</th>
                  <th className="text-center text-xs font-semibold text-slate-400 pb-2.5">ຈຳນວນ</th>
                  <th className="text-right text-xs font-semibold text-slate-400 pb-2.5">ລາຄາ/ໜ່ວຍ</th>
                  <th className="text-right text-xs font-semibold text-slate-400 pb-2.5">ລວມ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sale.items.map((item, i) => (
                  <tr key={i} className="hover:bg-slate-50/50">
                    <td className="py-2.5 text-xs text-slate-400">{i + 1}</td>
                    <td className="py-2.5 font-medium text-slate-700">{item.name}</td>
                    <td className="py-2.5 text-center text-slate-500">{item.qty}</td>
                    <td className="py-2.5 text-right text-slate-500">{formatCurrency(item.price, currency)}</td>
                    <td className="py-2.5 text-right font-semibold text-slate-800">
                      {formatCurrency(item.qty * item.price, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200">
                  <td colSpan={3} />
                  <td className="pt-3 text-xs text-slate-400 text-right">ລວມຍອດ</td>
                  <td className="pt-3 text-right font-semibold text-slate-700">{formatCurrency(sale.subtotal, currency)}</td>
                </tr>
                <tr>
                  <td colSpan={3} />
                  <td className="py-0.5 text-xs text-slate-400 text-right">ອາກອນ 10%</td>
                  <td className="py-0.5 text-right text-slate-500 text-sm">{formatCurrency(sale.vat, currency)}</td>
                </tr>
                <tr>
                  <td colSpan={3} />
                  <td className="pt-1 text-sm font-bold text-slate-700 text-right">ຍອດລວມ</td>
                  <td className="pt-1 text-right text-base font-bold text-brand-700">{formatCurrency(sale.total, currency)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
