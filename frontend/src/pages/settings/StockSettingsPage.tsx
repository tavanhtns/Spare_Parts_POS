import { useState } from 'react';
import { Save, Package, Plus, Trash2, Barcode } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-brand-500' : 'bg-slate-200'}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

interface UnitItem {
  id: string;
  name: string;
  abbr: string;
}

type BarcodeFormat = 'CODE128' | 'CODE39' | 'EAN13' | 'QR';

export default function StockSettingsPage() {
  const [defaultMinStock, setDefaultMinStock] = useState(5);
  const [autoAlert, setAutoAlert] = useState(true);
  const [trackSerial, setTrackSerial] = useState(false);
  const [allowNegative, setAllowNegative] = useState(false);
  const [barcodeFormat, setBarcodeFormat] = useState<BarcodeFormat>('CODE128');
  const [units, setUnits] = useState<UnitItem[]>([
    { id: '1', name: 'ຊິ້ນ',   abbr: 'ຊິ້ນ' },
    { id: '2', name: 'ກ່ອງ',   abbr: 'ກ່ອງ' },
    { id: '3', name: 'ຊຸດ',    abbr: 'ຊຸດ' },
    { id: '4', name: 'ລິດ',    abbr: 'ລ' },
    { id: '5', name: 'ກິໂລ',   abbr: 'ກກ' },
  ]);
  const [newUnit, setNewUnit] = useState('');
  const [newAbbr, setNewAbbr] = useState('');

  function addUnit() {
    if (!newUnit || !newAbbr) return;
    setUnits(prev => [...prev, { id: String(Date.now()), name: newUnit, abbr: newAbbr }]);
    setNewUnit(''); setNewAbbr('');
  }

  function removeUnit(id: string) {
    setUnits(prev => prev.filter(u => u.id !== id));
  }

  function handleSave() {
    toast.success('ບັນທຶກການຕັ້ງຄ່າສາງສຳເລັດ');
  }

  const BARCODE_OPTIONS: { key: BarcodeFormat; label: string; desc: string }[] = [
    { key: 'CODE128', label: 'CODE 128', desc: 'ມາດຕະຖານທົ່ວໄປ (ແນະນຳ)' },
    { key: 'CODE39',  label: 'CODE 39',  desc: 'ຮອງຮັບ A-Z, 0-9' },
    { key: 'EAN13',   label: 'EAN-13',   desc: 'ມາດຕະຖານສາກົນ 13 ຕົວ' },
    { key: 'QR',      label: 'QR Code',  desc: 'ສະແກນດ້ວຍ smartphone' },
  ];

  return (
    <div className="max-w-2xl space-y-4">
      {/* Stock thresholds */}
      <div className="card p-5 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-50">
              <Package size={18} className="text-brand-700" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-brand-700">ຕັ້ງຄ່າສາງ</h2>
              <p className="text-xs text-slate-400">ຈຳນວນ, ຫົວໜ່ວຍ ແລະ barcode</p>
            </div>
          </div>
          <Button size="sm" onClick={handleSave}><Save size={14} /> ບັນທຶກ</Button>
        </div>

        {/* Default min stock */}
        <div>
          <label className="label">ຈຳນວນຂັ້ນຕ່ຳ default (ສຳລັບສິນຄ້າໃໝ່)</label>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setDefaultMinStock(Math.max(0, defaultMinStock - 1))}
              className="w-9 h-9 rounded-xl border border-brand-200 flex items-center justify-center text-brand-700 hover:bg-brand-50 text-lg font-bold">
              −
            </button>
            <input
              type="number"
              min={0}
              value={defaultMinStock}
              onChange={e => setDefaultMinStock(Math.max(0, +e.target.value))}
              className="input-field w-20 text-center font-semibold"
            />
            <button type="button" onClick={() => setDefaultMinStock(defaultMinStock + 1)}
              className="w-9 h-9 rounded-xl border border-brand-200 flex items-center justify-center text-brand-700 hover:bg-brand-50 text-lg font-bold">
              +
            </button>
            <span className="text-sm text-slate-500">ຊິ້ນ</span>
          </div>
        </div>

        {/* Toggles */}
        <div className="divide-y divide-brand-50">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-slate-700">ແຈ້ງເຕືອນສິນຄ້າໃກ້ໝົດ</p>
              <p className="text-xs text-slate-400">ສະແດງ badge ເມື່ອຕ່ຳກວ່າຂັ້ນຕ່ຳ</p>
            </div>
            <Toggle checked={autoAlert} onChange={setAutoAlert} />
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-slate-700">ຕິດຕາມ Serial Number</p>
              <p className="text-xs text-slate-400">ບັນທຶກ serial number ຕໍ່ຊິ້ນ</p>
            </div>
            <Toggle checked={trackSerial} onChange={setTrackSerial} />
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-slate-700">ອະນຸຍາດ stock ຕິດລົບ</p>
              <p className="text-xs text-slate-400">ຂາຍໄດ້ແມ້ stock = 0 (ບໍ່ແນະນຳ)</p>
            </div>
            <Toggle checked={allowNegative} onChange={setAllowNegative} />
          </div>
        </div>
      </div>

      {/* Barcode format */}
      <div className="card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-brand-700 flex items-center gap-2">
          <Barcode size={16} /> ຮູບແບບ Barcode
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {BARCODE_OPTIONS.map((opt) => (
            <button key={opt.key} type="button" onClick={() => setBarcodeFormat(opt.key)}
              className={cn(
                'flex flex-col items-start p-3 rounded-xl border-2 text-left transition-colors',
                barcodeFormat === opt.key
                  ? 'border-brand-500 bg-brand-50'
                  : 'border-slate-200 hover:border-brand-300'
              )}>
              <p className={cn('text-sm font-semibold', barcodeFormat === opt.key ? 'text-brand-700' : 'text-slate-700')}>
                {opt.label}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Units */}
      <div className="card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-brand-700 flex items-center gap-2">
          <Package size={16} /> ຫົວໜ່ວຍນັບ
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {units.map((u) => (
            <div key={u.id} className="flex items-center justify-between p-2.5 bg-brand-50 rounded-xl">
              <div>
                <p className="text-sm font-medium text-slate-700">{u.name}</p>
                <p className="text-xs text-slate-400">{u.abbr}</p>
              </div>
              <button onClick={() => removeUnit(u.id)}
                className="p-1 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input value={newUnit} onChange={e => setNewUnit(e.target.value)}
            placeholder="ຊື່ຫົວໜ່ວຍ" className="input-field flex-1" />
          <input value={newAbbr} onChange={e => setNewAbbr(e.target.value)}
            placeholder="ຕົວຫຍໍ້" className="input-field w-24" />
          <Button variant="secondary" size="sm" onClick={addUnit}>
            <Plus size={14} /> ເພີ່ມ
          </Button>
        </div>
      </div>
    </div>
  );
}
