import { useState } from 'react';
import { Save, Tag, Plus, Trash2, Percent, Banknote } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useSettingsStore, type DiscountPreset } from '@/stores/settingsStore';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-brand-500' : 'bg-slate-200'}`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

export default function DiscountSettingsPage() {
  const { discountEnabled, discountMaxPercent, discountMaxAmount, discountRequireNote, discountPresets, setDiscountSettings } = useSettingsStore();

  const [enabled, setEnabled]           = useState(discountEnabled);
  const [maxPct, setMaxPct]             = useState(String(discountMaxPercent));
  const [maxAmt, setMaxAmt]             = useState(String(discountMaxAmount));
  const [requireNote, setRequireNote]   = useState(discountRequireNote);
  const [presets, setPresets]           = useState<DiscountPreset[]>(discountPresets);

  const [newLabel, setNewLabel]   = useState('');
  const [newType, setNewType]     = useState<'PERCENT' | 'AMOUNT'>('PERCENT');
  const [newValue, setNewValue]   = useState('');

  function addPreset() {
    const v = parseFloat(newValue);
    if (!newLabel || isNaN(v) || v <= 0) return;
    setPresets(prev => [...prev, { id: String(Date.now()), label: newLabel, type: newType, value: v }]);
    setNewLabel(''); setNewValue('');
  }

  function removePreset(id: string) {
    setPresets(prev => prev.filter(p => p.id !== id));
  }

  function handleSave() {
    const max = parseFloat(maxPct);
    const amt = parseFloat(maxAmt);
    setDiscountSettings({
      discountEnabled: enabled,
      discountMaxPercent: isNaN(max) ? 100 : Math.min(100, Math.max(0, max)),
      discountMaxAmount: isNaN(amt) ? 0 : Math.max(0, amt),
      discountRequireNote: requireNote,
      discountPresets: presets,
    });
    toast.success('ບັນທຶກການຕັ້ງຄ່າສ່ວນຫຼຸດສຳເລັດ');
  }

  return (
    <div className="max-w-2xl space-y-4">
      {/* General settings */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-50">
              <Tag size={18} className="text-brand-700" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-brand-700">ການຕັ້ງຄ່າສ່ວນຫຼຸດ</h2>
              <p className="text-xs text-slate-400">ກຳນົດກົດເກນສ່ວນຫຼຸດໃນລະບົບ</p>
            </div>
          </div>
          <Button size="sm" onClick={handleSave}><Save size={14} /> ບັນທຶກ</Button>
        </div>

        {/* Enable discount + max inputs — grid 3 cols */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end">
          {/* Toggle */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">ເປີດໃຊ້ສ່ວນຫຼຸດ</label>
            <div className="input-field h-12 flex items-center justify-between text-base cursor-pointer" onClick={() => setEnabled(v => !v)}>
              <span className="text-slate-600">{enabled ? 'ເປີດໃຊ້' : 'ປິດໃຊ້'}</span>
              <Toggle checked={enabled} onChange={setEnabled} />
            </div>
          </div>

          {/* Max percent */}
          <div className={cn('transition-opacity', !enabled && 'opacity-40 pointer-events-none')}>
            <label className="block text-sm font-medium text-slate-700 mb-2">ສ່ວນຫຼຸດສູງສຸດ (%)</label>
            <div className="relative">
              <input
                type="number"
                min={0}
                max={100}
                value={maxPct}
                onChange={e => setMaxPct(e.target.value)}
                className="input-field pr-10 h-12 text-base"
                placeholder="100"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">%</span>
            </div>
          </div>

          {/* Max amount */}
          <div className={cn('transition-opacity', !enabled && 'opacity-40 pointer-events-none')}>
            <label className="block text-sm font-medium text-slate-700 mb-2">ສ່ວນຫຼຸດສູງສຸດ (ກີບ)</label>
            <div className="relative">
              <input
                type="number"
                min={0}
                value={maxAmt}
                onChange={e => setMaxAmt(e.target.value)}
                className="input-field pr-10 h-12 text-base"
                placeholder="0"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">₭</span>
            </div>
          </div>
        </div>

        {/* Require note */}
        <div className="flex items-center justify-between py-3 border-t border-brand-50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-50">
              <Percent size={18} className="text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">ຕ້ອງໃສ່ໝາຍເຫດ</p>
              <p className="text-xs text-slate-400">ບັງຄັບໃຫ້ລະບຸເຫດຜົນເມື່ອໃຫ້ສ່ວນຫຼຸດ</p>
            </div>
          </div>
          <Toggle checked={requireNote} onChange={setRequireNote} />
        </div>
      </div>

      {/* Discount presets */}
      <div className={cn('card p-5 space-y-4 transition-opacity', !enabled && 'opacity-40 pointer-events-none')}>
        <h3 className="text-sm font-semibold text-brand-700 flex items-center gap-2">
          <Tag size={16} /> ສ່ວນຫຼຸດ Preset (ປຸ່ມດ່ວນ)
        </h3>
        <p className="text-xs text-slate-400 -mt-2">ປຸ່ມດ່ວນຈະສະແດງໃນໜ້າຊຳລະ ໃຫ້ຄລິກໄດ້ທັນທີ</p>

        {/* Preset list */}
        <div className="flex flex-wrap gap-2">
          {presets.length === 0 && (
            <p className="text-xs text-slate-400">ຍັງບໍ່ມີ preset</p>
          )}
          {presets.map(p => (
            <div key={p.id}
              className={cn(
                'flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl text-sm font-medium border',
                p.type === 'PERCENT'
                  ? 'bg-brand-50 text-brand-700 border-brand-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              )}>
              {p.type === 'PERCENT'
                ? <Percent size={13} />
                : <Banknote size={13} />
              }
              <span>{p.label}</span>
              <button onClick={() => removePreset(p.id)}
                className="ml-0.5 p-0.5 rounded-lg hover:bg-red-100 hover:text-red-500 text-slate-400 transition-colors">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>

        {/* Add preset */}
        <div className="flex gap-2 items-end flex-wrap">
          <div className="flex p-1 bg-brand-50 border border-brand-200 rounded-xl gap-1 flex-shrink-0">
            {(['PERCENT', 'AMOUNT'] as const).map(t => (
              <button key={t} type="button" onClick={() => setNewType(t)}
                className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1',
                  newType === t ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-500 hover:text-brand-700')}>
                {t === 'PERCENT' ? <><Percent size={11} /> %</> : <><Banknote size={11} /> ກີບ</>}
              </button>
            ))}
          </div>
          <div className="flex-1 min-w-28">
            <label className="label">ຊື່ / Label</label>
            <input value={newLabel} onChange={e => setNewLabel(e.target.value)}
              placeholder={newType === 'PERCENT' ? 'ເຊັ່ນ: 10%' : 'ເຊັ່ນ: 50,000₭'}
              className="input-field" />
          </div>
          <div className="w-32">
            <label className="label">ຄ່າ</label>
            <div className="relative">
              <input type="number" min={0} value={newValue} onChange={e => setNewValue(e.target.value)}
                placeholder="0" className="input-field pr-7" />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {newType === 'PERCENT' ? '%' : '₭'}
              </span>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={addPreset} className="flex-shrink-0 self-end">
            <Plus size={14} /> ເພີ່ມ
          </Button>
        </div>
      </div>
    </div>
  );
}
