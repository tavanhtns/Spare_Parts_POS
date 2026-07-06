import { useState } from 'react';
import { toast } from 'sonner';
import { Banknote, Wallet, Printer, HandCoins, CalendarDays, Shuffle } from 'lucide-react';
import { useSalesStore } from '@/stores/salesStore';
import { useReceivablesStore } from '@/stores/receivablesStore';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useCartStore } from '@/stores/cartStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatCurrency } from '@/lib/formatters';
import type { PaymentMethod } from '@pos/shared';

interface Customer { id: string; code: string; name: string; phone: string; }

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  customer?: Customer | null;
}

type PayMode = PaymentMethod | 'SPLIT' | 'CREDIT';

const ALL_PAYMENT_METHODS: { value: PayMode; label: string; icon: React.ReactNode; key: 'paymentCash' | 'paymentTransfer' | 'paymentSplit' | 'paymentQR' | null }[] = [
  { value: 'CASH',     label: 'ເງິນສົດ',  icon: <Banknote size={16} />,                                    key: 'paymentCash' },
  { value: 'TRANSFER', label: 'ໂອນ',      icon: <Wallet size={16} />,                                      key: 'paymentTransfer' },
  { value: 'SPLIT',    label: 'ທັງສອງ',   icon: <Shuffle size={16} />,                                     key: 'paymentSplit' },
  { value: 'CREDIT',   label: 'ຕິດໜີ້',    icon: <HandCoins size={16} />,                                   key: null },
];

export function PaymentModal({ open, onClose, onSuccess, customer }: PaymentModalProps) {
  const { addSale } = useSalesStore();
  const { add: addReceivable } = useReceivablesStore();
  const { items, paymentMethod, setPaymentMethod, discountAmount, discountType, setDiscount, clear } = useCartStore();
  const { currency, vatEnabled, vatRate,
    discountEnabled, discountMaxPercent, discountMaxAmount,
    paymentCash, paymentTransfer, paymentSplit, paymentCredit, bankAccounts,
    shopName, address, phone, email, openTime, closeTime, showOnReceipt, receiptFooter, receiptWidth,
  } = useSettingsStore();

  const PAYMENT_METHODS = ALL_PAYMENT_METHODS.filter(pm => {
    if (pm.key === null) return paymentCredit ?? true;
    if (pm.key === 'paymentCash')     return paymentCash;
    if (pm.key === 'paymentTransfer') return paymentTransfer;
    if (pm.key === 'paymentSplit')    return paymentSplit;
    return true;
  });

  const [payMode, setPayMode] = useState<PayMode>(paymentMethod ?? 'CASH');

  const [paidAmount, setPaidAmount]     = useState('');
  const [splitCash, setSplitCash]       = useState('');
  const [splitTransfer, setSplitTransfer] = useState('');
  const [loading, setLoading]           = useState(false);
  const [discountInput, setDiscountInput] = useState(discountAmount > 0 ? String(discountAmount) : '');
  const [discountTypeLocal, setDiscountTypeLocal] = useState<'PERCENT' | 'AMOUNT'>(discountType);
  const [dueDate, setDueDate]           = useState('');
  const [creditNote, setCreditNote]     = useState('');

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const discountVal = parseFloat(discountInput) || 0;
  const discount = discountTypeLocal === 'PERCENT' ? subtotal * (discountVal / 100) : discountVal;
  const afterDiscount = Math.max(0, subtotal - discount);
  const vat = vatEnabled ? afterDiscount * (vatRate / 100) : 0;
  const total = afterDiscount + vat;

  const paid    = parseFloat(paidAmount.replace(/,/g, '')) || 0;
  const change  = Math.max(0, paid - total);

  const cashAmt     = parseFloat(splitCash.replace(/,/g, ''))     || 0;
  const transferAmt = parseFloat(splitTransfer.replace(/,/g, '')) || 0;
  const splitTotal  = cashAmt + transferAmt;
  const splitChange = Math.max(0, splitTotal - total);
  const splitRemain = Math.max(0, total - splitTotal);

  function handleSelectMode(mode: PayMode) {
    setPayMode(mode);
    if (mode !== 'SPLIT' && mode !== 'CREDIT') setPaymentMethod(mode as PaymentMethod);
    setPaidAmount('');
    setSplitCash('');
    setSplitTransfer('');
  }

  const printReceipt = (invNo: string) => {
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2,'0')}/${String(now.getMonth()+1).padStart(2,'0')}/${now.getFullYear()}`;
    const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    const payLabel: Record<string, string> = { CASH: 'ເງິນສົດ', TRANSFER: 'ໂອນເງິນ', SPLIT: 'ປະສົມ', CREDIT: 'ໜີ້ (ຄ້າງຊຳລະ)' };
    const mmWidth = receiptWidth === '56mm' ? '56mm' : '80mm';

    const itemRows = items.map(i =>
      `<div class="row">
        <span style="flex:1">${i.name}</span>
        <span style="width:40px;text-align:center">${i.qty}</span>
        <span style="width:70px;text-align:right">₭${(i.unitPrice * i.qty).toLocaleString()}</span>
      </div>`
    ).join('');

    const html = `<!DOCTYPE html><html><head>
<meta charset="utf-8"/>
<title>ໃບຮັບເງິນ</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box;}
  body{font-family:'Courier New',monospace;font-size:12px;background:#fff;}
  .receipt{width:${mmWidth};margin:0 auto;padding:10px 8px;}
  .center{text-align:center;}
  .row{display:flex;justify-content:space-between;margin-bottom:2px;}
  .hr{border:none;border-top:1px dashed #999;margin:6px 0;}
  .shop-name{font-size:15px;font-weight:bold;text-align:center;letter-spacing:0.03em;}
  .sub-info{font-size:10px;text-align:center;color:#555;margin-top:1px;}
  .open-hours{font-size:10px;text-align:center;color:#628ECB;margin-top:2px;}
  .section-title{text-align:center;font-weight:600;margin-bottom:4px;}
  .col-head{font-size:10px;color:#888;}
  .inv-no{color:#395886;font-weight:600;}
  .red{color:#e53e3e;font-weight:500;}
  .grand{font-size:14px;font-weight:bold;}
  .footer{text-align:center;font-weight:600;margin-top:4px;}
  .dots{text-align:center;color:#ccc;letter-spacing:0.15em;margin-top:6px;}
  .credit-warn{background:#fff3cd;border:1px solid #ffc107;border-radius:4px;padding:6px 8px;font-size:11px;margin-top:6px;text-align:center;}
  @media print{@page{margin:0;size:${mmWidth} auto;}}
</style></head><body>
<div class="receipt">
  <div class="shop-name">${shopName || 'Systory Spare Parts POS'}</div>
  ${phone ? `<div class="sub-info">📞 ${phone}</div>` : ''}
  ${address ? `<div class="sub-info">📍 ${address}</div>` : ''}
  ${showOnReceipt ? `<div class="open-hours">ເປີດບໍລິການ: ${openTime} - ${closeTime}</div>` : ''}
  <hr class="hr"/>
  <div class="section-title">ໃບຮັບເງິນ</div>
  <div class="row"><span>ວັນທີ: ${dateStr}</span><span>${timeStr}</span></div>
  <div class="row"><span>ເລກບິນ:</span><span class="inv-no">${invNo}</span></div>
  ${customer ? `<div class="row"><span>ລູກຄ້າ:</span><span style="font-weight:600">${customer.name}</span></div>` : ''}
  <hr class="hr"/>
  <div class="row col-head">
    <span style="flex:1">ລາຍການ</span>
    <span style="width:40px;text-align:center">ຈຳນວນ</span>
    <span style="width:70px;text-align:right">ລາຄາ</span>
  </div>
  ${itemRows}
  <hr class="hr"/>
  <div class="row"><span>ລວມຍອດ :</span><span class="red">₭${subtotal.toLocaleString()}</span></div>
  ${discountVal > 0 ? `<div class="row"><span>ສ່ວນຫຼຸດ :</span><span class="red">-₭${Math.round(discount).toLocaleString()}</span></div>` : ''}
  ${vatEnabled ? `<div class="row"><span>ອາກອນ (${vatRate}%) :</span><span class="red">₭${Math.round(vat).toLocaleString()}</span></div>` : ''}
  <hr class="hr"/>
  <div class="row grand"><span>ຍອດລວມ :</span><span>₭${Math.round(total).toLocaleString()}</span></div>
  <div class="row" style="margin-top:3px"><span>ວິທີຊຳລະ :</span><span>${payLabel[payMode] ?? payMode}</span></div>
  ${payMode === 'CREDIT' && dueDate ? `<div class="row"><span>ກຳນົດຊຳລະ :</span><span style="font-weight:600;color:#e53e3e">${dueDate}</span></div>` : ''}
  ${payMode === 'CREDIT' ? `<div class="credit-warn">⚠️ ໜີ້ຄ້າງຊຳລະ — ກະລຸນາຊຳລະພາຍໃນກຳນົດ</div>` : ''}
  <hr class="hr"/>
  <div class="footer">${receiptFooter || 'ຂໍຂອບໃຈທີ່ໃຊ້ບໍລິການ'}</div>
  <div class="dots">• • • • • • • • • • • •</div>
</div>
<script>setTimeout(()=>{window.print();window.onafterprint=()=>window.close();},300);</script>
</body></html>`;

    const win = window.open('', '_blank', 'width=420,height=650');
    if (win) { win.document.write(html); win.document.close(); }
  };

  const handleConfirm = async () => {
    if (payMode === 'CASH' && paid < total) {
      toast.error('ຈຳນວນເງິນທີ່ຈ່າຍບໍ່ພໍ'); return;
    }
    if (payMode === 'SPLIT' && splitTotal < total) {
      toast.error('ຈຳນວນເງິນທີ່ຈ່າຍຍັງບໍ່ຄົບ'); return;
    }
    if (payMode === 'CREDIT' && !dueDate) {
      toast.error('ກະລຸນາລະບຸວັນຄົບກຳນົດຊຳລະ'); return;
    }
    if (payMode === 'CREDIT' && !customer) {
      toast.error('ກະລຸນາເລືອກລູກຄ້າກ່ອນ'); return;
    }

    setDiscount(discountVal, discountTypeLocal);
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
      const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      const invNo   = `INV-${now.getFullYear()}-${String(Math.floor(Math.random()*9000)+1000)}`;
      const saleId  = Date.now().toString();

      addSale({
        id: saleId,
        invoiceNo: invNo,
        date: dateStr,
        time: timeStr,
        customer: customer?.name ?? '—',
        items: items.map(i => ({ name: i.name, qty: i.qty, price: i.unitPrice })),
        subtotal,
        discount: Math.round(discount),
        vat: Math.round(vat),
        total: Math.round(total),
        payment: payMode as 'CASH' | 'TRANSFER' | 'QR' | 'SPLIT' | 'CREDIT',
        status: payMode === 'CREDIT' ? 'pending' : 'paid',
        cashier: 'ແອດມິນ',
      });

      if (payMode === 'CREDIT') {
        const today = dateStr;
        const isOverdue = dueDate < today;
        const desc = items.map(i => i.name).join(', ').slice(0, 80);
        addReceivable({
          id: `rec-${saleId}`,
          saleId,
          invoiceNo: invNo,
          customerName: customer!.name,
          phone: customer!.phone ?? '',
          description: desc || 'ໜີ້ຈາກໃບຂາຍ',
          originalAmount: Math.round(subtotal),
          discount: Math.round(discount),
          amount: Math.round(total),
          dueDate,
          status: isOverdue ? 'overdue' : 'pending',
          note: creditNote,
          createdAt: dateStr,
          spareParts: items.map((item, idx) => ({
            id: `${saleId}-p${idx}`,
            name: item.name,
            sku: item.sku,
            qty: item.qty,
            unitPrice: item.unitPrice,
            total: item.lineTotal ?? item.unitPrice * item.qty,
          })),
          services: [],
        });
      }

      printReceipt(invNo);
      toast.success(payMode === 'CREDIT' ? 'ບັນທຶກໜີ້ສຳເລັດ!' : 'ຊຳລະເງິນສຳເລັດ!');
      clear();
      onSuccess?.();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ຊຳລະເງິນ"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>ຍົກເລີກ</Button>
          <Button onClick={handleConfirm} loading={loading}>
            {payMode === 'CREDIT' ? 'ບັນທຶກໜີ້ & ພິມໃບ' : 'ຢືນຢັນ & ພິມໃບເກັບເງິນ'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* ສ່ວນຫຼຸດ */}
        {discountEnabled && (
          <div>
            <p className="label">ສ່ວນຫຼຸດ</p>
            <div className="flex gap-2">
              <div className="flex p-1 bg-brand-50 border border-brand-200 rounded-xl gap-1">
                {(['AMOUNT', 'PERCENT'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => { setDiscountTypeLocal(t); setDiscountInput(''); }}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      discountTypeLocal === t ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-500 hover:text-brand-700'
                    }`}
                  >
                    {t === 'AMOUNT' ? 'ກີບ' : '%'}
                  </button>
                ))}
              </div>
              <div className="relative flex-1">
                <input
                  type="number"
                  min={0}
                  max={discountTypeLocal === 'PERCENT'
                    ? (discountMaxPercent > 0 ? discountMaxPercent : 100)
                    : (discountMaxAmount > 0 ? discountMaxAmount : undefined)}
                  value={discountInput}
                  onChange={e => {
                    const val = parseFloat(e.target.value) || 0;
                    const maxPct = discountMaxPercent > 0 ? discountMaxPercent : 100;
                    const maxAmt = discountMaxAmount > 0 ? discountMaxAmount : Infinity;
                    if (discountTypeLocal === 'PERCENT' && val > maxPct) return;
                    if (discountTypeLocal === 'AMOUNT' && val > maxAmt) return;
                    setDiscountInput(e.target.value);
                  }}
                  placeholder="0"
                  className="input-field text-right pr-12"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                  {discountTypeLocal === 'PERCENT' ? '%' : '₭'}
                </span>
              </div>
            </div>
            {discountVal > 0 && (
              <p className="text-xs text-emerald-600 mt-1 text-right">
                ຫຼຸດ {formatCurrency(discount, currency)}
              </p>
            )}
            {discountMaxPercent > 0 && discountTypeLocal === 'PERCENT' && (
              <p className="text-xs text-slate-400 mt-1 text-right">ສ່ວນຫຼຸດສູງສຸດ {discountMaxPercent}%</p>
            )}
            {discountMaxAmount > 0 && discountTypeLocal === 'AMOUNT' && (
              <p className="text-xs text-slate-400 mt-1 text-right">ສ່ວນຫຼຸດສູງສຸດ {formatCurrency(discountMaxAmount, currency)}</p>
            )}
          </div>
        )}

        {/* Total */}
        <div className={`rounded-2xl p-4 text-center ${payMode === 'CREDIT' ? 'bg-orange-50' : 'bg-brand-50'}`}>
          <p className="text-xs text-slate-500 mb-1">ຍອດທີ່ຕ້ອງຊຳລະ</p>
          <p className={`text-3xl font-bold ${payMode === 'CREDIT' ? 'text-orange-600' : 'text-brand-700'}`}>
            {formatCurrency(total, currency)}
          </p>
          {discountVal > 0 && (
            <p className="text-xs text-slate-400 mt-0.5 line-through">{formatCurrency(subtotal, currency)}</p>
          )}
        </div>

        {/* Payment Method */}
        <div>
          <p className="label">ວິທີຊຳລະ</p>
          <div className="grid grid-cols-4 gap-2">
            {PAYMENT_METHODS.map((pm) => (
              <button
                key={pm.value}
                onClick={() => handleSelectMode(pm.value)}
                className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl border text-xs font-medium transition-colors ${
                  payMode === pm.value
                    ? pm.value === 'CREDIT'
                      ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                      : 'bg-brand-700 text-white border-brand-700 shadow-sm'
                    : pm.value === 'CREDIT'
                      ? 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100'
                      : 'bg-white border-brand-200 text-slate-600 hover:bg-brand-50'
                }`}
              >
                <span className="flex items-center gap-0.5">{pm.icon}</span>
                {pm.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cash */}
        {payMode === 'CASH' && (
          <div className="space-y-2">
            <Input
              label="ຈຳນວນເງິນທີ່ຮັບ"
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={paidAmount}
              onChange={(e) => {
                const raw = e.target.value.replace(/,/g, '');
                if (!/^\d*$/.test(raw)) return;
                setPaidAmount(raw ? Number(raw).toLocaleString() : '');
              }}
              leftIcon={<Banknote size={16} />}
            />
            {paid > 0 && (
              <div className="flex justify-between text-sm font-semibold text-emerald-600 bg-emerald-50 p-3 rounded-xl">
                <span>ເງິນທອນ</span>
                <span>{formatCurrency(change, currency)}</span>
              </div>
            )}
          </div>
        )}

        {/* Transfer */}
        {payMode === 'TRANSFER' && (
          <div className="space-y-2">
            {bankAccounts.length > 0 ? (
              <>
                <p className="text-xs text-slate-500 font-medium">ບັນຊີທະນາຄານ</p>
                {bankAccounts.map(acc => (
                  <div key={acc.id} className="flex items-center gap-3 p-3 bg-brand-50 rounded-xl">
                    <Wallet size={16} className="text-brand-600 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-slate-700">{acc.bank} — {acc.accountNo}</p>
                      <p className="text-xs text-slate-500">{acc.accountName}</p>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center py-4 text-xs text-slate-400">
                ຍັງບໍ່ໄດ້ຕັ້ງຄ່າບັນຊີທະນາຄານ
              </div>
            )}
          </div>
        )}

        {/* Split */}
        {payMode === 'SPLIT' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">ຈຳນວນເງິນສົດ</label>
                <div className="relative">
                  <Banknote size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text" inputMode="numeric" value={splitCash}
                    onChange={e => {
                      const raw = e.target.value.replace(/,/g, '');
                      if (!/^\d*$/.test(raw)) return;
                      setSplitCash(raw ? Number(raw).toLocaleString() : '');
                      const c = parseFloat(raw) || 0;
                      const remain = Math.max(0, total - c);
                      setSplitTransfer(remain > 0 ? remain.toLocaleString() : '');
                    }}
                    placeholder="0" className="input-field pl-9"
                  />
                </div>
              </div>
              <div>
                <label className="label">ຈຳນວນໂອນ</label>
                <div className="relative">
                  <Wallet size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text" inputMode="numeric" value={splitTransfer}
                    onChange={e => {
                      const raw = e.target.value.replace(/,/g, '');
                      if (!/^\d*$/.test(raw)) return;
                      setSplitTransfer(raw ? Number(raw).toLocaleString() : '');
                      const t = parseFloat(raw) || 0;
                      const remain = Math.max(0, total - t);
                      setSplitCash(remain > 0 ? remain.toLocaleString() : '');
                    }}
                    placeholder="0" className="input-field pl-9"
                  />
                </div>
              </div>
            </div>
            {splitRemain > 0 && (
              <div className="flex justify-between text-sm text-red-500 font-medium bg-red-50 px-3 py-2 rounded-xl">
                <span>ຍັງຄ້າງ</span><span>{formatCurrency(splitRemain, currency)}</span>
              </div>
            )}
            {splitChange > 0 && (
              <div className="flex justify-between text-sm text-emerald-600 font-semibold bg-emerald-50 px-3 py-2 rounded-xl">
                <span>ເງິນທອນ</span><span>{formatCurrency(splitChange, currency)}</span>
              </div>
            )}
          </div>
        )}

        {/* Credit */}
        {payMode === 'CREDIT' && (
          <div className="space-y-3">
            {!customer && (
              <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-xl text-xs text-orange-700">
                ⚠️ ກະລຸນາເລືອກລູກຄ້າກ່ອນໃຊ້ວິທີນີ້
              </div>
            )}
            <div>
              <label className="label flex items-center gap-1.5"><CalendarDays size={13} /> ວັນຄົບກຳນົດຊຳລະ *</label>
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label">ໝາຍເຫດ</label>
              <input value={creditNote} onChange={e => setCreditNote(e.target.value)} className="input-field" placeholder="ໝາຍເຫດ..." />
            </div>
            <div className="flex items-center gap-2 p-3 bg-orange-50 rounded-xl">
              <HandCoins size={16} className="text-orange-500" />
              <span className="text-xs text-orange-700">ລາຍການນີ້ຈະຖືກບັນທຶກໄວ້ໃນ ໜີ້ຕ້ອງຮັບ ອັດຕະໂນມັດ</span>
            </div>
          </div>
        )}

        {/* Receipt note */}
        {payMode !== 'CREDIT' && (
          <div className="flex items-center gap-2 p-3 bg-brand-50 rounded-xl">
            <Printer size={16} className="text-brand-500" />
            <span className="text-xs text-slate-600">ພິມໃບເກັບເງິນ thermal 80mm ອັດຕະໂນມັດ</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
