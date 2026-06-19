import { useState } from 'react';
import { toast } from 'sonner';
import { Banknote, Wallet, Printer } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useCartStore } from '@/stores/cartStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatCurrency } from '@/lib/formatters';
import type { PaymentMethod } from '@pos/shared';

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
}

type PayMode = PaymentMethod | 'SPLIT';

const ALL_PAYMENT_METHODS: { value: PayMode; label: string; icon: React.ReactNode; key: 'paymentCash' | 'paymentTransfer' | 'paymentSplit' }[] = [
  { value: 'CASH',     label: 'ເງິນສົດ', icon: <Banknote size={16} />, key: 'paymentCash' },
  { value: 'TRANSFER', label: 'ໂອນ',     icon: <Wallet size={16} />,   key: 'paymentTransfer' },
  { value: 'SPLIT',    label: 'ທັງສອງ',  icon: <><Banknote size={14} /><Wallet size={14} /></>, key: 'paymentSplit' },
];

export function PaymentModal({ open, onClose }: PaymentModalProps) {
  const { items, paymentMethod, setPaymentMethod, discountAmount, discountType, setDiscount, clear } = useCartStore();
  const { currency, vatEnabled, vatRate, paymentCash, paymentTransfer, paymentSplit, bankAccounts } = useSettingsStore();

  const PAYMENT_METHODS = ALL_PAYMENT_METHODS.filter(pm =>
    pm.key === 'paymentCash' ? paymentCash :
    pm.key === 'paymentTransfer' ? paymentTransfer :
    paymentSplit
  );
  const [payMode, setPayMode] = useState<PayMode>(paymentMethod ?? 'CASH');
  const [paidAmount, setPaidAmount] = useState('');
  const [splitCash, setSplitCash] = useState('');
  const [splitTransfer, setSplitTransfer] = useState('');
  const [loading, setLoading] = useState(false);
  const [discountInput, setDiscountInput] = useState(discountAmount > 0 ? String(discountAmount) : '');
  const [discountTypeLocal, setDiscountTypeLocal] = useState<'PERCENT' | 'AMOUNT'>(discountType);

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
    if (mode !== 'SPLIT') setPaymentMethod(mode as PaymentMethod);
    setPaidAmount('');
    setSplitCash('');
    setSplitTransfer('');
  }

  function fillSplitTransfer() {
    const remain = Math.max(0, total - cashAmt);
    setSplitTransfer(String(remain));
  }

  const handleConfirm = async () => {
    if (payMode === 'CASH' && paid < total) {
      toast.error('ຈຳນວນເງິນທີ່ຈ່າຍບໍ່ພໍ'); return;
    }
    if (payMode === 'SPLIT' && splitTotal < total) {
      toast.error('ຈຳນວນເງິນທີ່ຈ່າຍຍັງບໍ່ຄົບ'); return;
    }
    setDiscount(discountVal, discountTypeLocal);
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      toast.success('ຊຳລະເງິນສຳເລັດ! ເລກບິນ: #INV-2026-0001');
      clear();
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
            ຢືນຢັນ & ພິມໃບເກັບເງິນ
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* ສ່ວນຫຼຸດ */}
        <div>
          <p className="label">ສ່ວນຫຼຸດ</p>
          <div className="flex gap-2">
            <div className="flex p-1 bg-brand-50 border border-brand-200 rounded-xl gap-1">
              {(['AMOUNT', 'PERCENT'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDiscountTypeLocal(t)}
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
                max={discountTypeLocal === 'PERCENT' ? 100 : undefined}
                value={discountInput}
                onChange={e => setDiscountInput(e.target.value)}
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
        </div>

        {/* Total */}
        <div className="bg-brand-50 rounded-2xl p-4 text-center">
          <p className="text-xs text-slate-500 mb-1">ຍອດທີ່ຕ້ອງຊຳລະ</p>
          <p className="text-3xl font-bold text-brand-700">{formatCurrency(total, currency)}</p>
          {discountVal > 0 && (
            <p className="text-xs text-slate-400 mt-0.5 line-through">{formatCurrency(subtotal, currency)}</p>
          )}
        </div>

        {/* Payment Method */}
        <div>
          <p className="label">ວິທີຊຳລະ</p>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_METHODS.map((pm) => (
              <button
                key={pm.value}
                onClick={() => handleSelectMode(pm.value)}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-colors ${
                  payMode === pm.value
                    ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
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

        {/* Split: Cash + Transfer */}
        {payMode === 'SPLIT' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">ຈຳນວນເງິນສົດ</label>
                <div className="relative">
                  <Banknote size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={splitCash}
                    onChange={e => {
                      const raw = e.target.value.replace(/,/g, '');
                      if (!/^\d*$/.test(raw)) return;
                      const fmt = raw ? Number(raw).toLocaleString() : '';
                      setSplitCash(fmt);
                      const c = parseFloat(raw) || 0;
                      const remain = Math.max(0, total - c);
                      setSplitTransfer(remain > 0 ? remain.toLocaleString() : '');
                    }}
                    placeholder="0"
                    className="input-field pl-9"
                  />
                </div>
              </div>
              <div>
                <label className="label">ຈຳນວນໂອນ</label>
                <div className="relative">
                  <Wallet size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={splitTransfer}
                    onChange={e => {
                      const raw = e.target.value.replace(/,/g, '');
                      if (!/^\d*$/.test(raw)) return;
                      const fmt = raw ? Number(raw).toLocaleString() : '';
                      setSplitTransfer(fmt);
                      const t = parseFloat(raw) || 0;
                      const remain = Math.max(0, total - t);
                      setSplitCash(remain > 0 ? remain.toLocaleString() : '');
                    }}
                    placeholder="0"
                    className="input-field pl-9"
                  />
                </div>
              </div>
            </div>
            {splitRemain > 0 && (
              <div className="flex justify-between text-sm text-red-500 font-medium bg-red-50 px-3 py-2 rounded-xl">
                <span>ຍັງຄ້າງ</span>
                <span>{formatCurrency(splitRemain, currency)}</span>
              </div>
            )}
            {splitChange > 0 && (
              <div className="flex justify-between text-sm text-emerald-600 font-semibold bg-emerald-50 px-3 py-2 rounded-xl">
                <span>ເງິນທອນ</span>
                <span>{formatCurrency(splitChange, currency)}</span>
              </div>
            )}
          </div>
        )}

        {/* Receipt */}
        <div className="flex items-center gap-2 p-3 bg-brand-50 rounded-xl">
          <Printer size={16} className="text-brand-500" />
          <span className="text-xs text-slate-600">ພິມໃບເກັບເງິນ thermal 80mm ອັດຕະໂນມັດ</span>
        </div>
      </div>
    </Modal>
  );
}
