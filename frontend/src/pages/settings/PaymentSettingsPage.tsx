import { useState } from 'react';
import { Save, CreditCard, Banknote, Wallet, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useSettingsStore, type BankAccount } from '@/stores/settingsStore';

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
    paymentCash, paymentTransfer, paymentSplit,
    bankAccounts, setPaymentMethods, setBankAccounts,
  } = useSettingsStore();

  const [cash, setCash] = useState(paymentCash);
  const [transfer, setTransfer] = useState(paymentTransfer);
  const [split, setSplit] = useState(paymentSplit);
  const [accounts, setAccounts] = useState<BankAccount[]>(bankAccounts);
  const [newBank, setNewBank] = useState('');
  const [newNo, setNewNo] = useState('');
  const [newName, setNewName] = useState('');

  function addAccount() {
    if (!newBank || !newNo || !newName) return;
    setAccounts(prev => [...prev, { id: String(Date.now()), bank: newBank, accountNo: newNo, accountName: newName }]);
    setNewBank(''); setNewNo(''); setNewName('');
  }

  function removeAccount(id: string) {
    setAccounts(prev => prev.filter(a => a.id !== id));
  }

  function handleSave() {
    setPaymentMethods(cash, transfer, split);
    setBankAccounts(accounts);
    toast.success('ບັນທຶກການຕັ້ງຄ່າການຊຳລະສຳເລັດ');
  }

  const methods = [
    { icon: <Banknote size={18} className="text-emerald-600" />, label: 'ເງິນສົດ', desc: 'ຮັບຊຳລະດ້ວຍເງິນສົດ', checked: cash, onChange: setCash, color: 'bg-emerald-50' },
    { icon: <CreditCard size={18} className="text-brand-600" />, label: 'ໂອນ', desc: 'ໂອນຜ່ານບັນຊີທະນາຄານ', checked: transfer, onChange: setTransfer, color: 'bg-brand-50' },
    { icon: <Wallet size={18} className="text-purple-600" />, label: 'ທັງສອງ', desc: 'ຈ່າຍເງິນສົດ + ໂອນ ພ້ອມກັນ', checked: split, onChange: setSplit, color: 'bg-purple-50' },
  ];

  return (
    <div className="max-w-2xl space-y-4">
      {/* Payment methods */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-50">
              <CreditCard size={18} className="text-brand-700" />
            </div>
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

      {/* Bank accounts */}
      {transfer && (
        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-brand-700 flex items-center gap-2">
            <Banknote size={16} /> ບັນຊີທະນາຄານ
          </h3>

          <div className="space-y-2">
            {accounts.map((acc) => (
              <div key={acc.id} className="flex items-center justify-between p-3 bg-brand-50 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-slate-700">{acc.bank} — {acc.accountNo}</p>
                  <p className="text-xs text-slate-500">{acc.accountName}</p>
                </div>
                <button onClick={() => removeAccount(acc.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <input value={newBank} onChange={e => setNewBank(e.target.value)}
              placeholder="ທະນາຄານ" className="input-field" />
            <input value={newNo} onChange={e => setNewNo(e.target.value)}
              placeholder="ເລກບັນຊີ" className="input-field" />
            <input value={newName} onChange={e => setNewName(e.target.value)}
              placeholder="ຊື່ບັນຊີ" className="input-field" />
          </div>
          <Button variant="secondary" size="sm" onClick={addAccount}>
            <Plus size={14} /> ເພີ່ມບັນຊີ
          </Button>
        </div>
      )}
    </div>
  );
}
