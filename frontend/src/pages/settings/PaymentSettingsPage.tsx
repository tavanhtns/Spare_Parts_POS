import { useState, useRef } from 'react';
import { Save, CreditCard, Banknote, Wallet, Plus, Trash2, QrCode, HandCoins } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useSettingsStore, type BankAccount, type QRAccount } from '@/stores/settingsStore';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-brand-500' : 'bg-slate-200'}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

export default function PaymentSettingsPage() {
  const {
    paymentCash, paymentTransfer, paymentSplit, paymentQR, paymentCredit,
    bankAccounts, qrAccounts,
    vatEnabled, vatRate,
    discountEnabled, discountMaxPercent, discountRequireNote, discountPresets,
    setPaymentMethods, setBankAccounts, setQRAccounts, setVat, setDiscountSettings,
  } = useSettingsStore();

  // payment
  const [cash, setCash]         = useState(paymentCash);
  const [transfer, setTransfer] = useState(paymentTransfer);
  const [split, setSplit]       = useState(paymentSplit);
  const [qr, setQr]             = useState(paymentQR);
  const [credit, setCredit]     = useState(paymentCredit);
  const [transferSubBank, setTransferSubBank] = useState(bankAccounts.length > 0 || !paymentQR);
  const [transferSubQR, setTransferSubQR]     = useState(paymentQR);

  const [accounts, setAccounts] = useState<BankAccount[]>(bankAccounts);
  const [newBank, setNewBank]   = useState('');
  const [newNo, setNewNo]       = useState('');
  const [newName, setNewName]   = useState('');

  const [qrList, setQrList]         = useState<QRAccount[]>(qrAccounts);
  const [newQrLabel, setNewQrLabel] = useState('');
  const [newQrImage, setNewQrImage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // VAT
  const [vatOn, setVatOn]     = useState(vatEnabled);
  const [vatPct, setVatPct]   = useState(String(vatRate));

  // Discount
  const [discOn, setDiscOn]   = useState(discountEnabled);
  const [discMax, setDiscMax] = useState(String(discountMaxPercent));

  // ---- handlers ----
  function addAccount() {
    if (!newBank || !newNo || !newName) return;
    setAccounts(prev => [...prev, { id: String(Date.now()), bank: newBank, accountNo: newNo, accountName: newName }]);
    setNewBank(''); setNewNo(''); setNewName('');
  }
  function removeAccount(id: string) { setAccounts(prev => prev.filter(a => a.id !== id)); }

  function handleQrImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setNewQrImage(ev.target?.result as string);
    reader.readAsDataURL(file);
  }
  function addQR() {
    if (!newQrLabel || !newQrImage) return;
    setQrList(prev => [...prev, { id: String(Date.now()), label: newQrLabel, image: newQrImage }]);
    setNewQrLabel(''); setNewQrImage('');
    if (fileRef.current) fileRef.current.value = '';
  }
  function removeQR(id: string) { setQrList(prev => prev.filter(q => q.id !== id)); }

  function handleSave() {
    setPaymentMethods(cash, transfer, split, transfer && transferSubQR, credit);
    setBankAccounts(accounts);
    setQRAccounts(qrList);
    const vr = Math.min(100, Math.max(0, parseFloat(vatPct) || 0));
    setVat(vr, vatOn);
    const dm = Math.min(100, Math.max(0, parseFloat(discMax) || 100));
    setDiscountSettings({ discountEnabled: discOn, discountMaxPercent: dm, discountMaxAmount: 0, discountRequireNote, discountPresets });
    toast.success('ບັນທຶກການຕັ້ງຄ່າການຊຳລະສຳເລັດ');
  }

  const methods = [
    { icon: <Banknote size={18} className="text-emerald-600" />,  label: 'ເງິນສົດ',  desc: 'ຮັບຊຳລະດ້ວຍເງິນສົດ',           checked: cash,     onChange: setCash,     color: 'bg-emerald-50'  },
    { icon: <CreditCard size={18} className="text-brand-600" />,  label: 'ໂອນ',      desc: 'ໂອນຜ່ານບັນຊີທະນາຄານ / QR',    checked: transfer, onChange: setTransfer, color: 'bg-brand-50'    },
    { icon: <Wallet size={18} className="text-purple-600" />,     label: 'ທັງສອງ',   desc: 'ຈ່າຍເງິນສົດ + ໂອນ ພ້ອມກັນ',   checked: split,    onChange: setSplit,    color: 'bg-purple-50'   },
    { icon: <HandCoins size={18} className="text-orange-500" />,  label: 'ຕິດໜີ້',   desc: 'ຂາຍເຊື່ອ ບັນທຶກໜີ້ຕ້ອງຮັບ',   checked: credit,   onChange: setCredit,   color: 'bg-orange-50'   },
  ];

  return (
    <div className="max-w-2xl space-y-4">

      {/* ── Payment methods ── */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-50"><CreditCard size={18} className="text-brand-700" /></div>
            <div>
              <h2 className="text-sm font-semibold text-brand-700">ວິທີການຊຳລະ</h2>
              <p className="text-xs text-slate-400">ເລືອກວິທີຊຳລະທີ່ຮັບ</p>
            </div>
          </div>
          <Button size="sm" onClick={handleSave}><Save size={14} /> ບັນທຶກ</Button>
        </div>
        <div className="divide-y divide-brand-50">
          {methods.map((m) => (
            <div key={m.label} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className={cn('p-2 rounded-xl', m.color)}>{m.icon}</div>
                <div>
                  <p className="text-sm font-medium text-slate-700">{m.label}</p>
                  <p className="text-xs text-slate-400">{m.desc}</p>
                </div>
              </div>
              <Toggle checked={m.checked} onChange={m.onChange} />
            </div>
          ))}
        </div>
      </div>


      {/* ── Transfer details ── */}
      {transfer && (
        <div className="card p-5 space-y-4">

          {/* Combined list */}
          {(accounts.length > 0 || qrList.length > 0) && (
            <div className="space-y-2">
              {accounts.map((acc) => (
                <div key={acc.id} className="flex items-center justify-between p-3 bg-brand-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Banknote size={14} className="text-brand-500 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-slate-700">{acc.bank} — {acc.accountNo}</p>
                      <p className="text-xs text-slate-500">{acc.accountName}</p>
                    </div>
                  </div>
                  <button onClick={() => removeAccount(acc.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {qrList.map((q) => (
                <div key={q.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <QrCode size={14} className="text-blue-500 flex-shrink-0" />
                    <div className="flex items-center gap-3">
                      <img src={q.image} alt={q.label} className="w-8 h-8 rounded-lg object-cover" />
                      <p className="text-sm font-medium text-slate-700">{q.label}</p>
                    </div>
                  </div>
                  <button onClick={() => removeQR(q.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Bank add form */}
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <input value={newBank} onChange={e => setNewBank(e.target.value)} placeholder="ທະນາຄານ" className="input-field" />
              <input value={newNo}   onChange={e => setNewNo(e.target.value)}   placeholder="ເລກບັນຊີ" className="input-field" />
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="ຊື່ບັນຊີ"  className="input-field" />
            </div>
            <div className="flex gap-2 items-center">
              <div onClick={() => fileRef.current?.click()}
                className="w-10 h-10 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors flex-shrink-0 overflow-hidden">
                {newQrImage
                  ? <img src={newQrImage} alt="" className="w-full h-full object-cover" />
                  : <QrCode size={14} className="text-slate-300" />
                }
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleQrImage} />
              <input value={newQrLabel} onChange={e => setNewQrLabel(e.target.value)}
                placeholder="ຊື່ QR (ທາງເລືອກ: BCEL OnePay...)" className="input-field flex-1" />
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={addAccount}><Plus size={14} /> ເພີ່ມບັນຊີ</Button>
              {newQrLabel && newQrImage && (
                <Button variant="secondary" size="sm" onClick={addQR}><Plus size={14} /> ເພີ່ມ QR</Button>
              )}
            </div>
          </div>

        </div>
      )}


    </div>
  );
}
