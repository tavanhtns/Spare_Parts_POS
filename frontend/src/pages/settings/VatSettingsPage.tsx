import { useState } from 'react';
import { Save, Receipt, Percent, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatCurrency } from '@/lib/formatters';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-brand-500' : 'bg-slate-200'}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

const PRESET_RATES = [0, 5, 7, 10, 15, 20];

export default function VatSettingsPage() {
  const { vatEnabled, vatRate, setVat, currency } = useSettingsStore();

  const [enabled, setEnabled] = useState(vatEnabled);
  const [rate, setRate]       = useState(String(vatRate));

  const rateNum = parseFloat(rate) || 0;

  // preview calculation
  const examplePrice = 500000;
  const vatAmt  = enabled ? examplePrice * (rateNum / 100) : 0;
  const total   = examplePrice + vatAmt;

  function handleSave() {
    const r = Math.min(100, Math.max(0, rateNum));
    setVat(r, enabled);
    toast.success('ບັນທຶກການຕັ້ງຄ່າ VAT ສຳເລັດ');
  }

  return (
    <div className="max-w-2xl space-y-4">
      {/* Main settings */}
      <div className="card p-5 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-50">
              <Receipt size={18} className="text-brand-700" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-brand-700">ການຕັ້ງຄ່າ VAT / ອາກອນ</h2>
              <p className="text-xs text-slate-400">ກຳນົດອັດຕາອາກອນມູນຄ່າເພີ່ມ</p>
            </div>
          </div>
          <Button size="sm" onClick={handleSave}><Save size={14} /> ບັນທຶກ</Button>
        </div>

        {/* Toggle */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50">
          <div className="flex items-center gap-3">
            <div className={cn('p-2.5 rounded-xl transition-colors', enabled ? 'bg-brand-100' : 'bg-slate-200')}>
              <Percent size={18} className={enabled ? 'text-brand-700' : 'text-slate-400'} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">ເປີດໃຊ້ VAT</p>
              <p className="text-xs text-slate-400">ຄຳນວນ VAT ອັດຕະໂນມັດທຸກຄັ້ງທີ່ຂາຍ</p>
            </div>
          </div>
          <Toggle checked={enabled} onChange={setEnabled} />
        </div>

        {/* Rate input */}
        <div className={cn('space-y-3 transition-opacity', !enabled && 'opacity-40 pointer-events-none')}>
          <label className="label flex items-center gap-1.5">
            <Percent size={13} /> ອັດຕາ VAT (%)
          </label>

          {/* Preset buttons */}
          <div className="flex flex-wrap gap-2">
            {PRESET_RATES.map(r => (
              <button key={r} type="button"
                onClick={() => setRate(String(r))}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl text-sm font-medium border transition-colors',
                  rateNum === r
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-brand-300 hover:text-brand-700'
                )}>
                {r === 0 ? 'ບໍ່ມີ (0%)' : `${r}%`}
              </button>
            ))}
          </div>

          {/* Custom input */}
          <div className="flex items-center gap-3">
            <div className="relative w-36">
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={rate}
                onChange={e => setRate(e.target.value)}
                className="input-field pr-8 text-center text-base font-semibold"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">%</span>
            </div>
            <p className="text-xs text-slate-400">ຫຼືໃສ່ຄ່າເອງ (0 – 100)</p>
          </div>
        </div>
      </div>

      {/* Preview card */}
      <div className={cn('card p-5 space-y-4 transition-opacity', !enabled && 'opacity-40')}>
        <div className="flex items-center gap-2 text-sm font-semibold text-brand-700">
          <Info size={15} /> ຕົວຢ່າງການຄຳນວນ
        </div>
        <div className="bg-slate-50 rounded-2xl p-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>ລາຄາສິນຄ້າ</span>
            <span>{formatCurrency(examplePrice, currency)}</span>
          </div>
          <div className="flex justify-between text-amber-600">
            <span>VAT {rateNum}%</span>
            <span>+ {formatCurrency(vatAmt, currency)}</span>
          </div>
          <div className="h-px bg-slate-200" />
          <div className="flex justify-between font-bold text-brand-700 text-base">
            <span>ຍອດລວມ</span>
            <span>{formatCurrency(total, currency)}</span>
          </div>
        </div>
        <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-xl">
          <Info size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700">
            VAT ຈະຖືກຄຳນວນຈາກ ລາຄາຫຼັງຫັກສ່ວນຫຼຸດ ແລ້ວສະແດງໃນໃບເກັບເງິນ
          </p>
        </div>
      </div>
    </div>
  );
}
