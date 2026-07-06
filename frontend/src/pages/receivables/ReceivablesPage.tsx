import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Clock, AlertCircle,
  ChevronDown, Wallet, Receipt, CheckCircle2, Banknote, Shuffle, Printer, X,
} from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { useReceivablesStore, type ReceivableStatus, type Receivable } from '@/stores/receivablesStore';
import { cn } from '@/lib/utils';

const STATUS_META: Record<ReceivableStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: 'ຍັງບໍ່ທັນຊຳລະ', color: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',      icon: <Clock size={12} /> },
  overdue: { label: 'ຄ້າງຈ່າຍ',       color: 'bg-red-50 text-red-600 ring-1 ring-red-200',            icon: <AlertCircle size={12} /> },
  paid:    { label: 'ຊຳລະແລ້ວ',       color: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200', icon: <CheckCircle2 size={12} /> },
};

type PayMode = 'CASH' | 'TRANSFER' | 'SPLIT';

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
  const splitChange = Math.max(0, splitTotal - total);
  const splitRemain = Math.max(0, total - splitTotal);

  const METHODS = [
    { value: 'CASH' as PayMode,     label: 'ກຸນສົດ',  icon: <Banknote size={16} /> },
    { value: 'TRANSFER' as PayMode, label: 'ໂອນ',     icon: <Wallet size={16} /> },
    { value: 'SPLIT' as PayMode,    label: 'ທັງສອງ',  icon: <Shuffle size={16} /> },
  ];

  function printReceipt() {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStr = `${pad(now.getDate())}/${pad(now.getMonth()+1)}/${now.getFullYear()}`;
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const mmWidth = receiptWidth === '56mm' ? '56mm' : '80mm';
    const payLabel: Record<PayMode, string> = { CASH: 'ເງິນສົດ', TRANSFER: 'ໂອນເງິນ', SPLIT: 'ປະສົມ' };

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box;}
  body{font-family:'Courier New',monospace;font-size:12px;}
  .w{width:${mmWidth};margin:0 auto;padding:10px 8px;}
  .c{text-align:center;} .b{font-weight:bold;}
  .row{display:flex;justify-content:space-between;margin-bottom:2px;}
  .hr{border:none;border-top:1px dashed #999;margin:6px 0;}
  @media print{@page{margin:0;size:${mmWidth} auto;}}
</style></head><body><div class="w">
  <div class="c b" style="font-size:15px">${shopName || 'Systory Spare Parts POS'}</div>
  ${phone ? `<div class="c" style="font-size:10px">📞 ${phone}</div>` : ''}
  ${address ? `<div class="c" style="font-size:10px">📍 ${address}</div>` : ''}
  ${showOnReceipt ? `<div class="c" style="font-size:10px;color:#628ECB">ເປີດ: ${openTime} - ${closeTime}</div>` : ''}
  <hr class="hr"/>
  <div class="c b">ໃບຮັບຊຳລະໜີ້</div>
  <div class="row" style="margin-top:4px"><span>ວັນທີ: ${dateStr}</span><span>${timeStr}</span></div>
  <div class="row"><span>ເລກບິນ:</span><span style="color:#395886;font-weight:600">${item.invoiceNo}</span></div>
  <div class="row"><span>ລູກຄ້າ:</span><span style="font-weight:600">${item.customerName}</span></div>
  <hr class="hr"/>
  <div class="row"><span>${item.description}</span></div>
  <hr class="hr"/>
  <div class="row b" style="font-size:14px"><span>ຍອດຊຳລະ:</span><span>₭${total.toLocaleString()}</span></div>
  <div class="row" style="margin-top:3px"><span>ວິທີຊຳລະ:</span><span>${payLabel[payMode]}</span></div>
  <hr class="hr"/>
  <div class="c b">${receiptFooter || 'ຂໍຂອບໃຈທີ່ໃຊ້ບໍລິການ'}</div>
</div>
<script>setTimeout(()=>{window.print();window.onafterprint=()=>window.close();},300);</script>
</body></html>`;
    const win = window.open('', '_blank', 'width=420,height=600');
    if (win) { win.document.write(html); win.document.close(); }
  }

  async function handleConfirm() {
    if (payMode === 'CASH' && paid < total) return;
    if (payMode === 'SPLIT' && splitTotal < total) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const today = new Date().toISOString().slice(0, 10);
    printReceipt();
    const actualPaid = payMode === 'CASH' ? paid : payMode === 'SPLIT' ? splitTotal : total;
    onConfirm(today, actualPaid);
    setLoading(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">ຊຳລະໜີ້</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-4">
          {/* Amount */}
          <div className="rounded-2xl bg-brand-50 p-4 text-center">
            <p className="text-xs text-slate-500 mb-1">ຍອດທີ່ຕ້ອງຊຳລະ</p>
            <p className="text-3xl font-bold text-brand-700">{fmt(total)}</p>
            <p className="text-xs text-slate-400 mt-1">{item.customerName} · {item.invoiceNo}</p>
          </div>

          {/* Payment method */}
          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">ວິທີຊຳລະ</p>
            <div className="grid grid-cols-3 gap-2">
              {METHODS.map(m => (
                <button key={m.value} onClick={() => { setPayMode(m.value); setPaidAmount(''); setSplitCash(''); setSplitTransfer(''); }}
                  className={cn('flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl border text-xs font-medium transition-colors',
                    payMode === m.value ? 'bg-brand-700 text-white border-brand-700 shadow-sm' : 'bg-white border-brand-200 text-slate-600 hover:bg-brand-50')}>
                  {m.icon}{m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cash */}
          {payMode === 'CASH' && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500">ຈຳນວນກຸນທີ່ຮັບ</label>
              <div className="relative">
                <Banknote size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" inputMode="numeric" value={paidAmount}
                  onChange={e => { const r = e.target.value.replace(/,/g,''); if (!/^\d*$/.test(r)) return; setPaidAmount(r ? Number(r).toLocaleString() : ''); }}
                  placeholder="0" className="input-field pl-9" />
              </div>
              {paid > 0 && paid >= total && (
                <div className="flex justify-between text-sm font-semibold text-emerald-600 bg-emerald-50 p-3 rounded-xl">
                  <span>ເງິນທອນ</span><span>{fmt(change)}</span>
                </div>
              )}
              {paid > 0 && paid < total && (
                <div className="flex justify-between text-sm font-semibold text-red-500 bg-red-50 p-3 rounded-xl">
                  <span>ຍັງຄ້າງ</span><span>{fmt(total - paid)}</span>
                </div>
              )}
            </div>
          )}

          {/* Split */}
          {payMode === 'SPLIT' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">ເງິນສົດ</label>
                  <div className="relative">
                    <Banknote size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" inputMode="numeric" value={splitCash}
                      onChange={e => { const r = e.target.value.replace(/,/g,''); if (!/^\d*$/.test(r)) return; setSplitCash(r ? Number(r).toLocaleString() : ''); const c = parseFloat(r)||0; const rem = Math.max(0, total - c); setSplitTransfer(rem > 0 ? rem.toLocaleString() : ''); }}
                      placeholder="0" className="input-field pl-9 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">ໂອນ</label>
                  <div className="relative">
                    <Wallet size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" inputMode="numeric" value={splitTransfer}
                      onChange={e => { const r = e.target.value.replace(/,/g,''); if (!/^\d*$/.test(r)) return; setSplitTransfer(r ? Number(r).toLocaleString() : ''); const t = parseFloat(r)||0; const rem = Math.max(0, total - t); setSplitCash(rem > 0 ? rem.toLocaleString() : ''); }}
                      placeholder="0" className="input-field pl-9 text-sm" />
                  </div>
                </div>
              </div>
              {splitRemain > 0 && <div className="flex justify-between text-sm text-red-500 font-medium bg-red-50 px-3 py-2 rounded-xl"><span>ຍັງຄ້າງ</span><span>{fmt(splitRemain)}</span></div>}
              {splitChange > 0 && <div className="flex justify-between text-sm text-emerald-600 font-semibold bg-emerald-50 px-3 py-2 rounded-xl"><span>ເງິນທອນ</span><span>{fmt(splitChange)}</span></div>}
            </div>
          )}

          {/* Transfer note */}
          {payMode === 'TRANSFER' && (
            <div className="flex items-center gap-2 p-3 bg-brand-50 rounded-xl text-xs text-slate-600">
              <Wallet size={15} className="text-brand-500" /> ໂອນເງິນຜ່ານທະນາຄານ / ຈ່າຍ QR
            </div>
          )}

          {/* Print note */}
          <div className="flex items-center gap-2 p-3 bg-brand-50 rounded-xl">
            <Printer size={15} className="text-brand-500" />
            <span className="text-xs text-slate-600">ພິມໃນໃບກຸນ thermal {receiptWidth || '80mm'} ອັດຕະໂນມັດ</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2 px-5 pb-5">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">ຍົກເລີກ</button>
          <button onClick={handleConfirm} disabled={loading || (payMode === 'CASH' && paid < total) || (payMode === 'SPLIT' && splitTotal < total)}
            className="flex-1 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-medium hover:bg-brand-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5">
            {loading ? '...' : <><CheckCircle2 size={15} /> ຢືນຢັນ & ພິມໃນໃບກຸນ</>}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReceivableDetailModal({ item, currency, onPay, onPrint, onClose }: {
  item: Receivable;
  currency: 'LAK' | 'THB' | 'USD';
  onPay: () => void;
  onPrint: () => void;
  onClose: () => void;
}) {
  const fmt = (n: number) => formatCurrency(n, currency);
  const st = STATUS_META[item.status];
  const origAmt = item.originalAmount ?? item.amount;
  const discAmt = item.discount ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={`px-5 py-4 flex items-center justify-between ${item.status === 'paid' ? 'bg-emerald-50' : item.status === 'overdue' ? 'bg-red-50' : 'bg-amber-50'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${item.status === 'paid' ? 'bg-emerald-100' : item.status === 'overdue' ? 'bg-red-100' : 'bg-amber-100'}`}>
              <Banknote size={20} className={item.status === 'paid' ? 'text-emerald-600' : item.status === 'overdue' ? 'text-red-500' : 'text-amber-600'} />
            </div>
            <div>
              <p className="font-semibold text-slate-800">{item.customerName}</p>
              <p className="text-xs text-slate-500">{item.invoiceNo}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/60 text-slate-400"><X size={18} /></button>
        </div>

        {/* Status + amount */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${st.color}`}>
            {st.icon}{st.label}
          </span>
          <div className="text-right">
            <p className="text-2xl font-bold text-slate-800">{fmt(item.amount)}</p>
            <p className="text-xs text-slate-400">ຍອດທີ່ຕ້ອງຊຳລະ</p>
          </div>
        </div>

        {/* Details grid */}
        <div className="px-5 py-4 space-y-3">
          {[
            { label: 'ລູກຄ້າ',              value: item.customerName },
            { label: 'ເບີໂທ',               value: item.phone || '—' },
            { label: 'ລາຍລະອຽດ',           value: item.description },
            { label: 'ວັນທີສ້າງ',           value: item.createdAt },
            { label: 'ວັນຄົບກຳນົດ',         value: item.dueDate || '—' },
            ...(discAmt > 0 ? [
              { label: 'ລາຄາລວມ',           value: fmt(origAmt) },
              { label: 'ສ່ວນຫຼຸດ',           value: `-${fmt(discAmt)}` },
            ] : []),
            ...(item.status === 'paid' ? [
              { label: 'ວັນທີຊຳລະ',         value: item.paidAt ?? '—' },
              { label: 'ຍອດທີ່ຊຳລະ',        value: fmt(item.paidAmount ?? item.amount) },
            ] : []),
            ...(item.note ? [{ label: 'ໝາຍເຫດ', value: item.note }] : []),
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between items-start gap-4">
              <span className="text-xs text-slate-400 shrink-0 w-32">{label}</span>
              <span className="text-sm text-slate-700 font-medium text-right">{value}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="px-5 pb-5 flex gap-2">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            ປິດ
          </button>
          {item.status !== 'paid' ? (
            <button onClick={onPay} className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5">
              <Banknote size={15} /> ຊຳລະເງິນ
            </button>
          ) : (
            <button onClick={onPrint} className="flex-1 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-medium hover:bg-brand-800 transition-colors flex items-center justify-center gap-1.5">
              <Printer size={15} /> ພິມໃບບິນ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ReceiptPreviewModal({ item, onPrint, onClose }: {
  item: Receivable;
  onPrint: () => void;
  onClose: () => void;
}) {
  const { shopName, phone, showOnReceipt, openTime, closeTime, receiptFooter } = useSettingsStore();
  const paidDate = item.paidAt ?? item.createdAt;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xs overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <Printer size={16} className="text-slate-500" /> ໃບຮັບຊຳລະໜີ້
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><X size={16} /></button>
        </div>

        {/* Receipt preview */}
        <div className="p-5">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm mx-auto font-mono text-[11px] leading-relaxed p-4 space-y-0.5" style={{ maxWidth: 240 }}>
            <p className="text-center font-bold text-sm text-slate-800">{shopName || 'Systory Spare Parts POS'}</p>
            {phone && <p className="text-center text-slate-500">📞 {phone}</p>}
            {showOnReceipt && <p className="text-center text-blue-500" style={{ fontSize: 10 }}>ເປີດ: {openTime} - {closeTime}</p>}

            <div className="border-t border-dashed border-slate-300 my-2" />

            <p className="text-center font-semibold text-slate-700">ໃບຮັບຊຳລະໜີ້</p>

            <div className="flex justify-between text-slate-600 mt-1">
              <span>ວັນຊຳລະ:</span><span>{paidDate}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>ເລກບິນ:</span><span className="text-blue-600 font-semibold">{item.invoiceNo}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>ລູກຄ້າ:</span><span className="font-semibold">{item.customerName}</span>
            </div>
            {item.phone && <div className="flex justify-between text-slate-500"><span>ເບີ:</span><span>{item.phone}</span></div>}

            <div className="border-t border-dashed border-slate-300 my-2" />

            <p className="text-slate-600 truncate">{item.description}</p>

            <div className="border-t border-dashed border-slate-300 my-2" />

            <div className="flex justify-between text-slate-600">
              <span>ຍອດໜີ້:</span><span>₭{item.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-800 text-sm">
              <span>ຍອດຊຳລະ:</span><span>₭{(item.paidAmount ?? item.amount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>ສະຖານະ:</span><span>ຊຳລະແລ້ວ ✓</span>
            </div>

            <div className="border-t border-dashed border-slate-300 my-2" />
            <p className="text-center font-semibold text-slate-700">{receiptFooter || 'ຂໍຂອບໃຈທີ່ໃຊ້ບໍລິການ'}</p>
            <p className="text-center text-slate-300 tracking-widest">• • • • • • •</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2 px-5 pb-5">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            ປິດ
          </button>
          <button onClick={onPrint} className="flex-1 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-medium hover:bg-brand-800 transition-colors flex items-center justify-center gap-1.5">
            <Printer size={14} /> ພິມໃບບິນ
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReceivablesPage() {
  const navigate = useNavigate();
  const { currency, shopName, phone, address, showOnReceipt, openTime, closeTime, receiptFooter, receiptWidth } = useSettingsStore();
  const { items, markPaid, refreshOverdue } = useReceivablesStore();

  useEffect(() => { refreshOverdue(); }, []);

  const [search, setSearch]       = useState('');
  const [filterStatus, setFilter] = useState<ReceivableStatus | 'all'>('all');
  const [payTarget, setPayTarget] = useState<Receivable | null>(null);
  const [receiptTarget, setReceiptTarget] = useState<Receivable | null>(null);

  const fmt = (n: number) => formatCurrency(n, currency);

  function printPaidReceipt(item: Receivable) {
    const mmWidth = receiptWidth === '56mm' ? '56mm' : '80mm';
    const paidDate = item.paidAt ?? item.createdAt;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box;}
  body{font-family:'Courier New',monospace;font-size:12px;}
  .w{width:${mmWidth};margin:0 auto;padding:10px 8px;}
  .c{text-align:center;} .b{font-weight:bold;}
  .row{display:flex;justify-content:space-between;margin-bottom:2px;}
  .hr{border:none;border-top:1px dashed #999;margin:6px 0;}
  @media print{@page{margin:0;size:${mmWidth} auto;}}
</style></head><body><div class="w">
  <div class="c b" style="font-size:15px">${shopName || 'Systory Spare Parts POS'}</div>
  ${phone ? `<div class="c" style="font-size:10px">📞 ${phone}</div>` : ''}
  ${address ? `<div class="c" style="font-size:10px">📍 ${address}</div>` : ''}
  ${showOnReceipt ? `<div class="c" style="font-size:10px;color:#628ECB">ເປີດ: ${openTime} - ${closeTime}</div>` : ''}
  <hr class="hr"/>
  <div class="c b">ໃບຮັບຊຳລະໜີ້</div>
  <div class="row" style="margin-top:4px"><span>ວັນຊຳລະ:</span><span>${paidDate}</span></div>
  <div class="row"><span>ເລກບິນ:</span><span style="color:#395886;font-weight:600">${item.invoiceNo}</span></div>
  <div class="row"><span>ລູກຄ້າ:</span><span style="font-weight:600">${item.customerName}</span></div>
  ${item.phone ? `<div class="row"><span>ເບີ:</span><span>${item.phone}</span></div>` : ''}
  <hr class="hr"/>
  <div class="row"><span>${item.description}</span></div>
  <hr class="hr"/>
  <div class="row"><span>ຍອດໜີ້:</span><span>₭${item.amount.toLocaleString()}</span></div>
  <div class="row b" style="font-size:14px"><span>ຍອດຊຳລະ:</span><span>₭${(item.paidAmount ?? item.amount).toLocaleString()}</span></div>
  <div class="row" style="margin-top:3px"><span>ສະຖານະ:</span><span style="color:#059669;font-weight:600">ຊຳລະແລ້ວ ✓</span></div>
  <hr class="hr"/>
  <div class="c b">${receiptFooter || 'ຂໍຂອບໃຈທີ່ໃຊ້ບໍລິການ'}</div>
</div>
<script>setTimeout(()=>{window.print();window.onafterprint=()=>window.close();},300);</script>
</body></html>`;
    const win = window.open('', '_blank', 'width=420,height=600');
    if (win) { win.document.write(html); win.document.close(); }
  }

  const visible = useMemo(() => {
    let r = items;
    if (filterStatus !== 'all') r = r.filter(i => i.status === filterStatus);
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(i =>
        i.customerName.toLowerCase().includes(q) ||
        i.phone.includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.invoiceNo.toLowerCase().includes(q)
      );
    }
    return r;
  }, [items, search, filterStatus]);

  const total      = items.filter(i => i.status !== 'paid').reduce((s, i) => s + i.amount, 0);
  const overdueAmt = items.filter(i => i.status === 'overdue').reduce((s, i) => s + i.amount, 0);
  const paidAmt    = items.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0);

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'ຍັງຄ້າງຮັບທັງໝົດ', value: total,      color: 'text-brand-700',   bg: 'bg-brand-50',   icon: <Wallet size={18} className="text-brand-500" /> },
          { label: 'ເກີນກຳນົດ',         value: overdueAmt, color: 'text-red-600',      bg: 'bg-red-50',     icon: <AlertCircle size={18} className="text-red-500" /> },
          { label: 'ຮັບແລ້ວ',            value: paidAmt,    color: 'text-emerald-700', bg: 'bg-emerald-50', icon: <CheckCircle2 size={18} className="text-emerald-500" /> },
        ].map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className={cn('p-2.5 rounded-xl', s.bg)}>{s.icon}</div>
            <div>
              <p className="text-xs text-slate-400">{s.label}</p>
              <p className={cn('text-base font-bold', s.color)}>{fmt(s.value)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="ຄົ້ນຫາລູກໜີ້, ເລກບິນ..."
            className="input-field pl-9 text-sm" />
        </div>
        <div className="flex gap-1">
          {(['all', 'pending', 'overdue', 'paid'] as const).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={cn('px-3 py-1.5 text-xs rounded-xl transition-colors',
                filterStatus === s
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50')}>
              {s === 'all' ? 'ທັງໝົດ' : STATUS_META[s].label}
              {s !== 'all' && (
                <span className="ml-1 text-[10px] opacity-60">
                  ({items.filter(i => i.status === s).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
            <Receipt size={40} className="opacity-30" />
            <p className="text-sm">ຍັງບໍ່ມີໜີ້ຕ້ອງຮັບ</p>
            <p className="text-xs text-slate-300">ໜີ້ຈະຖືກເພີ່ມອັດຕະໂນມັດເມື່ອເລືອກ "ໜີ້" ໃນໜ້າຂາຍ</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-50 text-left text-xs text-brand-700">
                <th className="px-4 py-3 font-semibold">ວັນທີ</th>
                <th className="px-4 py-3 font-semibold">ລູກຄ້າ</th>
                <th className="px-4 py-3 font-semibold">ລາຍລະອຽດ</th>
                <th className="px-4 py-3 font-semibold text-right">ລາຄາລວມ</th>
                <th className="px-4 py-3 font-semibold text-right">ສ່ວນຫຼຸດ</th>
                <th className="px-4 py-3 font-semibold text-right">ຍອດທີ່ຕ້ອງຊຳລະ</th>
                <th className="px-4 py-3 font-semibold text-center">ສະຖານະ</th>
                <th className="px-4 py-3 font-semibold text-center">ວັນຄົບກຳນົດຊຳລະ</th>
                <th className="px-4 py-3 font-semibold text-right">ຍອດລວມຊຳລະ</th>
                <th className="px-4 py-3 font-semibold text-center">ຈັດການ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {visible.length === 0 && (
                <tr><td colSpan={10} className="text-center py-10 text-slate-400 text-sm">ບໍ່ມີລາຍການ</td></tr>
              )}
              {visible.map(item => {
                const st = STATUS_META[item.status];
                const origAmt = item.originalAmount ?? item.amount;
                const discAmt = item.discount ?? 0;
                return (
                    <tr key={item.id}
                      onClick={() => navigate(`/receivables/${item.id}`)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors">
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{item.createdAt}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{item.customerName}</p>
                        <p className="text-xs text-slate-400">{item.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-[180px]">
                        <p className="truncate">{item.description}</p>
                        <p className="text-xs text-brand-500 font-medium">{item.invoiceNo}</p>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700">{fmt(origAmt)}</td>
                      <td className="px-4 py-3 text-right text-emerald-600">
                        {discAmt > 0 ? `-${fmt(discAmt)}` : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-800">{fmt(item.amount)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', st.color)}>
                          {st.icon}{st.label}
                        </span>
                      </td>
                      <td className={cn('px-4 py-3 text-center text-xs font-medium whitespace-nowrap',
                        item.status === 'overdue' ? 'text-red-500' : 'text-slate-500')}>
                        {item.dueDate || '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {item.status === 'paid'
                          ? <span className="font-semibold text-emerald-600">{fmt(item.paidAmount ?? item.amount)}</span>
                          : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {item.status !== 'paid' && (
                            <button
                              onClick={e => { e.stopPropagation(); setPayTarget(item); }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-medium transition-colors"
                            >
                              <Banknote size={13} /> ຊຳລະ
                            </button>
                          )}
                          {item.status === 'paid' && (
                            <button
                              onClick={e => { e.stopPropagation(); setReceiptTarget(item); }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 text-xs font-medium transition-colors"
                            >
                              <Printer size={13} /> ພິມ
                            </button>
                          )}
                          <ChevronDown size={14} className="text-slate-400" />
                        </div>
                      </td>
                    </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {receiptTarget && (
        <ReceiptPreviewModal
          item={receiptTarget}
          onPrint={() => printPaidReceipt(receiptTarget)}
          onClose={() => setReceiptTarget(null)}
        />
      )}

      {payTarget && (
        <ReceivablePayModal
          item={payTarget}
          currency={currency}
          onConfirm={(paidAt, paidAmount) => markPaid(payTarget.id, paidAt, paidAmount)}
          onClose={() => setPayTarget(null)}
        />
      )}
    </div>
  );
}
