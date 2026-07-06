import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Trash2, Phone, FileText, Hash,
  Clock, AlertCircle, CheckCircle2, CreditCard, Banknote, Wallet, Shuffle,
  Printer, X, Receipt as ReceiptIcon, Package,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/formatters';
import { useReceivablesStore, type ReceivableStatus, type Receivable, type ReceivablePart } from '@/stores/receivablesStore';
import { useSettingsStore } from '@/stores/settingsStore';

/* ─── Status meta ──────────────────────────────────────────── */
const STATUS_META: Record<ReceivableStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  pending: { label: 'ຍັງບໍ່ທັນຊຳລະ', color: 'text-amber-700',  bg: 'bg-amber-50',   icon: <Clock size={12} /> },
  overdue: { label: 'ຄ້າງຈ່າຍ',       color: 'text-red-600',   bg: 'bg-red-50',     icon: <AlertCircle size={12} /> },
  paid:    { label: 'ຊຳລະແລ້ວ',       color: 'text-emerald-700', bg: 'bg-emerald-50', icon: <CheckCircle2 size={12} /> },
};

const STATUS_BADGE: Record<ReceivableStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  overdue: 'bg-red-50 text-red-600 ring-1 ring-red-200',
  paid:    'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
};

type PayMode = 'CASH' | 'TRANSFER' | 'SPLIT';

/* ─── Pay Modal ────────────────────────────────────────────── */
function ReceivablePayModal({ item, currency, onConfirm, onClose }: {
  item: Receivable;
  currency: 'LAK' | 'THB' | 'USD';
  onConfirm: (paidAt: string, paidAmount: number) => void;
  onClose: () => void;
}) {
  const { shopName, phone, address, showOnReceipt, openTime, closeTime, receiptFooter, receiptWidth } = useSettingsStore();
  const [payMode, setPayMode] = useState<PayMode>('CASH');
  const [paidAmount, setPaidAmount] = useState('');
  const [splitCash, setSplitCash] = useState('');
  const [splitTransfer, setSplitTransfer] = useState('');
  const [loading, setLoading] = useState(false);

  const total = item.amount;
  const fmt = (n: number) => formatCurrency(n, currency);

  const paid = parseFloat(paidAmount.replace(/,/g, '')) || 0;
  const change = Math.max(0, paid - total);
  const cashAmt = parseFloat(splitCash.replace(/,/g, '')) || 0;
  const transferAmt = parseFloat(splitTransfer.replace(/,/g, '')) || 0;
  const splitTotal = cashAmt + transferAmt;
  const splitRemain = Math.max(0, total - splitTotal);

  const METHODS = [
    { value: 'CASH' as PayMode,     label: 'ເງິນສົດ',  icon: <Banknote size={16} /> },
    { value: 'TRANSFER' as PayMode, label: 'ໂອນ',      icon: <Wallet size={16} /> },
    { value: 'SPLIT' as PayMode,    label: 'ທັງສອງ',   icon: <Shuffle size={16} /> },
  ];

  function printReceipt(paidAmt: number, paidDate: string) {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${pad(now.getDate())}/${pad(now.getMonth()+1)}/${now.getFullYear()}`;
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const mmWidth = receiptWidth === '56mm' ? '56mm' : '80mm';
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<style>*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'Courier New',monospace;font-size:11px;width:${mmWidth};padding:6px;}
.center{text-align:center;}.bold{font-weight:bold;}.big{font-size:15px;}
.line{border-top:1px dashed #000;margin:4px 0;}
.row{display:flex;justify-content:space-between;}
.status{text-align:center;font-size:13px;font-weight:bold;margin:4px 0;}
</style></head><body>
<div class="center bold" style="font-size:13px;">${shopName || 'ຮ້ານ'}</div>
${showOnReceipt && phone ? `<div class="center">${phone}</div>` : ''}
${showOnReceipt && address ? `<div class="center">${address}</div>` : ''}
${openTime && closeTime ? `<div class="center">ເວລາ: ${openTime}–${closeTime}</div>` : ''}
<div class="line"></div>
<div class="center bold">ໃບຮັບເງິນ</div>
<div class="row"><span>ວັນທີ:</span><span>${dateStr} ${timeStr}</span></div>
<div class="row"><span>ໃບແຈ້ງໜີ້:</span><span>${item.invoiceNo}</span></div>
<div class="row"><span>ລູກຄ້າ:</span><span>${item.customerName}</span></div>
${item.phone ? `<div class="row"><span>ເບີໂທ:</span><span>${item.phone}</span></div>` : ''}
<div class="line"></div>
<div class="row"><span>ລາຍລະອຽດ:</span><span>${item.description}</span></div>
${item.originalAmount ? `<div class="row"><span>ລາຄາລວມ:</span><span>${fmt(item.originalAmount)}</span></div>` : ''}
${item.discount ? `<div class="row"><span>ສ່ວນຫຼຸດ:</span><span>-${fmt(item.discount)}</span></div>` : ''}
<div class="row bold"><span>ຍອດທີ່ຕ້ອງຊຳລະ:</span><span>${fmt(total)}</span></div>
<div class="row bold"><span>ຍອດຊຳລະ:</span><span class="big">${fmt(paidAmt)}</span></div>
<div class="line"></div>
<div class="status">✓ ຊຳລະແລ້ວ</div>
${receiptFooter ? `<div class="center" style="margin-top:4px;font-size:10px;">${receiptFooter}</div>` : ''}
</body></html>`;
    const w = window.open('', '_blank', 'width=400,height=600');
    if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 400); }
  }

  function canConfirm() {
    if (payMode === 'CASH') return paid >= total;
    if (payMode === 'TRANSFER') return true;
    if (payMode === 'SPLIT') return splitTotal >= total;
    return false;
  }

  function handleConfirm() {
    setLoading(true);
    const today = new Date().toISOString().slice(0, 10);
    const actualPaid = payMode === 'CASH' ? paid : payMode === 'SPLIT' ? splitTotal : total;
    setTimeout(() => {
      onConfirm(today, actualPaid);
      printReceipt(actualPaid, today);
      setLoading(false);
    }, 300);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-brand-50 border-b border-brand-100 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">ໃບແຈ້ງໜີ້</p>
            <p className="font-bold text-brand-700">{item.invoiceNo}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-brand-100 text-slate-400 transition-colors"><X size={16} /></button>
        </div>

        <div className="p-6 space-y-4">
          {/* Amount display */}
          <div className="bg-brand-50 rounded-2xl p-4 text-center">
            <p className="text-xs text-slate-400 mb-1">ຍອດທີ່ຕ້ອງຊຳລະ</p>
            <p className="text-2xl font-bold text-brand-700">{fmt(total)}</p>
            <p className="text-xs text-slate-400 mt-0.5">{item.customerName}</p>
          </div>

          {/* Payment method */}
          <div className="grid grid-cols-3 gap-2">
            {METHODS.map(m => (
              <button key={m.value} onClick={() => setPayMode(m.value)}
                className={cn('flex flex-col items-center gap-1.5 py-3 rounded-2xl text-xs font-medium border-2 transition-all',
                  payMode === m.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-100 text-slate-400 hover:border-brand-200 hover:text-brand-500')}>
                {m.icon}
                {m.label}
              </button>
            ))}
          </div>

          {/* CASH */}
          {payMode === 'CASH' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">ຮັບເງິນ</label>
                <input type="number" value={paidAmount} onChange={e => setPaidAmount(e.target.value)}
                  placeholder="0" className="input-field text-base font-bold" />
              </div>
              {paid > 0 && (
                <div className={cn('flex justify-between rounded-xl px-4 py-2.5 text-sm font-medium',
                  paid >= total ? 'bg-emerald-50' : 'bg-red-50')}>
                  <span className={paid >= total ? 'text-emerald-600' : 'text-red-500'}>
                    {paid >= total ? 'ທອນ' : 'ຂາດ'}
                  </span>
                  <span className={cn('font-bold', paid >= total ? 'text-emerald-700' : 'text-red-600')}>
                    {fmt(Math.abs(paid - total))}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* TRANSFER */}
          {payMode === 'TRANSFER' && (
            <div className="bg-blue-50 rounded-xl p-4 text-center text-sm text-blue-600">
              <Wallet size={20} className="mx-auto mb-1.5 opacity-70" />
              <p>ກວດສອບການໂອນກ່ອນຢືນຢັນ</p>
              <p className="text-xs text-blue-400 mt-0.5">ຍອດ: {fmt(total)}</p>
            </div>
          )}

          {/* SPLIT */}
          {payMode === 'SPLIT' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">ເງິນສົດ</label>
                  <input type="number" value={splitCash} onChange={e => setSplitCash(e.target.value)}
                    placeholder="0" className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">ໂອນ</label>
                  <input type="number" value={splitTransfer} onChange={e => setSplitTransfer(e.target.value)}
                    placeholder="0" className="input-field" />
                </div>
              </div>
              {splitTotal > 0 && (
                <div className={cn('flex justify-between rounded-xl px-4 py-2.5 text-sm font-medium',
                  splitTotal >= total ? 'bg-emerald-50' : 'bg-amber-50')}>
                  <span className={splitTotal >= total ? 'text-emerald-600' : 'text-amber-600'}>
                    {splitTotal >= total ? 'ທອນ' : 'ຍັງຂາດ'}
                  </span>
                  <span className={cn('font-bold', splitTotal >= total ? 'text-emerald-700' : 'text-amber-700')}>
                    {fmt(splitTotal >= total ? splitTotal - total : splitRemain)}
                  </span>
                </div>
              )}
            </div>
          )}

          <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Printer size={11} /> ໃບກຸນຈະພິມອັດຕະໂນມັດຫຼັງຊຳລະ
          </p>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            ຍົກເລີກ
          </button>
          <button onClick={handleConfirm} disabled={!canConfirm() || loading}
            className="flex-1 py-2.5 rounded-xl bg-brand-500 text-white text-sm font-medium hover:bg-brand-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {loading
              ? <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> ກຳລັງດຳເນີນ...</>
              : <><Printer size={14} /> ຢືນຢັນ &amp; ພິມໃບກຸນ</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Page ─────────────────────────────────────────────────── */
export default function ReceivableDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { items, markPaid, remove } = useReceivablesStore();
  const { currency } = useSettingsStore();

  const [paying, setPaying] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [histTab, setHistTab] = useState<'parts' | 'payment'>('parts');

  const item = items.find(r => r.id === id);
  const fmt = (n: number) => formatCurrency(n, currency);

  function handlePaid(paidAt: string, paidAmount: number) {
    if (!item) return;
    markPaid(item.id, paidAt, paidAmount);
    setPaying(false);
    toast.success('ຊຳລະໜີ້ສຳເລັດ');
  }

  function handleDelete() {
    if (!item) return;
    remove(item.id);
    toast.success('ລຶບລາຍການສຳເລັດ');
    navigate('/receivables');
  }

  function printReceipt() {
    if (!item || item.status !== 'paid') return;
    const { shopName, phone, address, showOnReceipt, openTime, closeTime, receiptFooter, receiptWidth } = useSettingsStore.getState();
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${pad(now.getDate())}/${pad(now.getMonth()+1)}/${now.getFullYear()}`;
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const mmWidth = receiptWidth === '56mm' ? '56mm' : '80mm';
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<style>*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'Courier New',monospace;font-size:11px;width:${mmWidth};padding:6px;}
.center{text-align:center;}.bold{font-weight:bold;}.big{font-size:15px;}
.line{border-top:1px dashed #000;margin:4px 0;}
.row{display:flex;justify-content:space-between;}
.status{text-align:center;font-size:13px;font-weight:bold;margin:4px 0;}
</style></head><body>
<div class="center bold" style="font-size:13px;">${shopName || 'ຮ້ານ'}</div>
${showOnReceipt && phone ? `<div class="center">${phone}</div>` : ''}
${showOnReceipt && address ? `<div class="center">${address}</div>` : ''}
${openTime && closeTime ? `<div class="center">ເວລາ: ${openTime}–${closeTime}</div>` : ''}
<div class="line"></div>
<div class="center bold">ໃບຮັບເງິນ</div>
<div class="row"><span>ວັນທີ:</span><span>${dateStr} ${timeStr}</span></div>
<div class="row"><span>ໃບແຈ້ງໜີ້:</span><span>${item.invoiceNo}</span></div>
<div class="row"><span>ລູກຄ້າ:</span><span>${item.customerName}</span></div>
${item.phone ? `<div class="row"><span>ເບີໂທ:</span><span>${item.phone}</span></div>` : ''}
<div class="line"></div>
<div class="row"><span>ລາຍລະອຽດ:</span><span>${item.description}</span></div>
${item.originalAmount ? `<div class="row"><span>ລາຄາລວມ:</span><span>${fmt(item.originalAmount)}</span></div>` : ''}
${item.discount ? `<div class="row"><span>ສ່ວນຫຼຸດ:</span><span>-${fmt(item.discount)}</span></div>` : ''}
<div class="row bold"><span>ຍອດທີ່ຕ້ອງຊຳລະ:</span><span>${fmt(item.amount)}</span></div>
${item.paidAmount ? `<div class="row bold"><span>ຍອດທີ່ຊຳລະ:</span><span class="big">${fmt(item.paidAmount)}</span></div>` : ''}
<div class="line"></div>
<div class="status">✓ ຊຳລະແລ້ວ</div>
</body></html>`;
    const w = window.open('', '_blank', 'width=400,height=600');
    if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 400); }
  }

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-3">
        <ReceiptIcon size={40} className="opacity-30" />
        <p>ບໍ່ພົບຂໍ້ມູນໜີ້ສິນ</p>
        <button onClick={() => navigate('/receivables')} className="text-brand-500 text-sm hover:underline">← ກັບຄືນ</button>
      </div>
    );
  }

  const meta = STATUS_META[item.status];
  const isOverdue = item.status === 'overdue';
  const isPaid = item.status === 'paid';

  return (
    <div className="space-y-5">

      {/* ── Back bar ── */}
      <div className="flex items-center gap-2">
        <button onClick={() => navigate('/receivables')}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors">
          <ArrowLeft size={15} /> ໜີ້ຕ້ອງຮັບ
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-sm text-slate-600 font-medium">{item.customerName}</span>
      </div>

      {/* ── Hero ── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex items-center gap-5">
          {/* Icon avatar */}
          <div className="flex-shrink-0">
            <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center', meta.bg)}>
              <ReceiptIcon size={28} className={meta.color} />
            </div>
          </div>

          {/* Name + invoice */}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-slate-800 leading-tight truncate">{item.customerName}</h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="font-mono text-xs text-brand-700 bg-brand-50 px-2 py-0.5 rounded-lg">{item.invoiceNo}</span>
              <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold', STATUS_BADGE[item.status])}>
                {meta.icon} {meta.label}
              </span>
              {isOverdue && (
                <span className="text-[11px] text-red-400">ຄົບກຳນົດ: {item.dueDate}</span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-center px-4 py-2.5 rounded-xl bg-brand-50">
              <p className="text-xs text-slate-400 whitespace-nowrap">ຍອດທີ່ຕ້ອງຊຳລະ</p>
              <p className="text-sm font-bold text-brand-700">{fmt(item.amount)}</p>
            </div>
            {isPaid && item.paidAmount != null && (
              <div className="text-center px-4 py-2.5 rounded-xl bg-emerald-50">
                <p className="text-xs text-slate-400 whitespace-nowrap">ຍອດຊຳລະແລ້ວ</p>
                <p className="text-sm font-bold text-emerald-600">{fmt(item.paidAmount)}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {!isPaid && (
              <button onClick={() => setPaying(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-white bg-brand-500 hover:bg-brand-700 transition-colors shadow-sm">
                <Wallet size={13} /> ຊຳລະ
              </button>
            )}
            {isPaid && (
              <button onClick={printReceipt}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-emerald-600 border border-emerald-200 hover:bg-emerald-50 transition-colors">
                <Printer size={13} /> ພິມໃບບິນ
              </button>
            )}
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 border border-slate-200 transition-colors">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Body: 2-col ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left: info panels */}
        <div className="space-y-4">

          {/* Contact */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4">ຂໍ້ມູນຕິດຕໍ່</h3>
            <div className="space-y-3">
              {item.phone && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                    <Phone size={13} className="text-brand-500" />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">ເບີໂທ</p>
                    <p className="text-sm font-medium text-slate-700">{item.phone}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                  <FileText size={13} className="text-brand-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">ລາຍລະອຽດ</p>
                  <p className="text-sm font-medium text-slate-700 break-words">{item.description || '—'}</p>
                </div>
              </div>
              {item.note && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FileText size={13} className="text-amber-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">ໝາຍເຫດ</p>
                    <p className="text-sm text-slate-600 break-words">{item.note}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* General info */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4 flex items-center gap-1.5">
              <Hash size={11} /> ຂໍ້ມູນທົ່ວໄປ
            </h3>
            <div className="space-y-0">
              {[
                { label: 'ເລກໃບແຈ້ງໜີ້', value: item.invoiceNo, mono: true },
                { label: 'ສະຖານະ',        value: meta.label },
                { label: 'ວັນທີສ້າງ',      value: item.createdAt },
                { label: 'ວັນຄົບກຳນົດ',   value: item.dueDate },
                ...(item.paidAt ? [{ label: 'ວັນທີຊຳລະ', value: item.paidAt }] : []),
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                  <span className="text-xs text-slate-400">{row.label}</span>
                  <span className={cn('text-xs font-medium', (row as { mono?: boolean }).mono ? 'font-mono text-brand-700' : 'text-slate-700')}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile stats */}
          <div className="md:hidden grid grid-cols-2 gap-3">
            <div className="bg-brand-50 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">ຍອດທີ່ຕ້ອງຊຳລະ</p>
              <p className="text-base font-bold text-brand-700">{fmt(item.amount)}</p>
            </div>
            {isPaid && item.paidAmount != null && (
              <div className="bg-emerald-50 rounded-2xl p-4 text-center">
                <p className="text-xs text-slate-400">ຍອດຊຳລະ</p>
                <p className="text-base font-bold text-emerald-600">{fmt(item.paidAmount)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: tabs */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-slate-100 overflow-x-auto">
            {([
              { key: 'parts',   label: 'ລາຍການອາໄຫຼ່',  count: item.spareParts?.length ?? 0, icon: <Package size={13} /> },
              { key: 'payment', label: 'ຂໍ້ມູນການຊຳລະ', count: isPaid ? 1 : 0,              icon: <CreditCard size={13} /> },
            ] as { key: typeof histTab; label: string; count: number; icon: React.ReactNode }[]).map(t => (
              <button key={t.key} onClick={() => setHistTab(t.key)}
                className={cn(
                  'flex items-center gap-2 px-5 py-4 text-xs font-medium border-b-2 -mb-px whitespace-nowrap transition-colors',
                  histTab === t.key
                    ? 'border-brand-500 text-brand-500'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                )}>
                {t.icon}
                {t.label}
                <span className={cn(
                  'px-1.5 py-0.5 rounded-full text-[10px] font-bold',
                  histTab === t.key ? 'bg-brand-100 text-brand-600' : 'bg-slate-100 text-slate-400'
                )}>{t.count}</span>
              </button>
            ))}
          </div>

          {/* ── ລາຍການອາໄຫຼ່ ── */}
          {histTab === 'parts' && (
            (item.spareParts && item.spareParts.length > 0) ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100">
                      {['#', 'ຊື່ອາໄຫຼ່', 'ລະຫັດ', 'ຈຳນວນ', 'ລາຄາ/ຊິ້ນ', 'ລວມ'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-semibold text-slate-400 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {item.spareParts.map((p, i) => (
                      <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                        <td className="px-4 py-3 font-medium text-slate-700">{p.name}</td>
                        <td className="px-4 py-3 font-mono text-brand-500">{p.sku || '—'}</td>
                        <td className="px-4 py-3 text-slate-600">{p.qty}</td>
                        <td className="px-4 py-3 text-slate-600">{fmt(p.unitPrice)}</td>
                        <td className="px-4 py-3 font-bold text-slate-700">{fmt(p.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50/60 border-t border-slate-100">
                      <td colSpan={5} className="px-4 py-3 text-xs font-semibold text-slate-500 text-right">ລວມ</td>
                      <td className="px-4 py-3 font-bold text-brand-700">
                        {fmt(item.spareParts.reduce((s, p) => s + p.total, 0))}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="py-16 text-center">
                <div className="flex flex-col items-center gap-2 text-slate-300">
                  <Package size={28} className="opacity-40" />
                  <p className="text-xs text-slate-400">ບໍ່ມີລາຍການອາໄຫຼ່</p>
                </div>
              </div>
            )
          )}

          {/* ── ຂໍ້ມູນການຊຳລະ ── */}
          {histTab === 'payment' && (
            isPaid ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100">
                      {['ໃບແຈ້ງໜີ້', 'ລາຄາລວມ', 'ສ່ວນຫຼຸດ', 'ຍອດທີ່ຕ້ອງຊຳລະ', 'ຍອດຊຳລະ', 'ວັນທີຊຳລະ'].map(h => (
                        <th key={h} className="px-5 py-3 text-left font-semibold text-slate-400 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    <tr className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-brand-500 font-mono">{item.invoiceNo}</td>
                      <td className="px-5 py-3.5 text-slate-600">{item.originalAmount ? fmt(item.originalAmount) : fmt(item.amount)}</td>
                      <td className="px-5 py-3.5 text-slate-600">{item.discount ? fmt(item.discount) : '—'}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-700">{fmt(item.amount)}</td>
                      <td className="px-5 py-3.5 font-bold text-emerald-600">{item.paidAmount != null ? fmt(item.paidAmount) : fmt(item.amount)}</td>
                      <td className="px-5 py-3.5 text-slate-400">{item.paidAt ?? '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-16 text-center">
                <div className="flex flex-col items-center gap-3 text-slate-300">
                  <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center', meta.bg)}>
                    {item.status === 'overdue'
                      ? <AlertCircle size={28} className="text-red-300" />
                      : <Clock size={28} className="text-amber-300" />
                    }
                  </div>
                  <p className="text-xs text-slate-400">{meta.label} — ຍັງບໍ່ໄດ້ຊຳລະ</p>
                  <button onClick={() => setPaying(true)}
                    className="mt-1 flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-brand-500 hover:bg-brand-700 transition-colors shadow-sm">
                    <Wallet size={14} /> ຊຳລະດຽວນີ້
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* ── Pay Modal ── */}
      {paying && (
        <ReceivablePayModal
          item={item}
          currency={currency}
          onConfirm={handlePaid}
          onClose={() => setPaying(false)}
        />
      )}

      {/* ── Delete confirm ── */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-800">ຢືນຢັນການລຶບ</h3>
            <p className="text-sm text-slate-500">
              ທ່ານແນ່ໃຈແລ້ວບໍ່ທີ່ຈະລຶບໜີ້ <span className="font-semibold text-slate-700">{item.invoiceNo}</span>?
              ການລຶບນີ້ບໍ່ສາມາດຍ້ອນຄືນໄດ້.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                ຍົກເລີກ
              </button>
              <button onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors">
                ລຶບ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
