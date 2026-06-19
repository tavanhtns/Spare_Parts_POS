import { useState } from 'react';
import {
  Search, BarChart2, TrendingDown, ShoppingBag, ClipboardList,
  BookOpen, Package, Archive, Users, Store, Save, RotateCcw, CheckCheck, X,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const FEATURES = [
  { key: 'salesReport',   label: 'ລາຍງານການຂາຍ',         icon: <BarChart2 size={13} /> },
  { key: 'financeReport', label: 'ລາຍງານລາຍຮັບ-ລາຍຈ່າຍ', icon: <TrendingDown size={13} /> },
  { key: 'pos',           label: 'ໜ້າຂາຍ',              icon: <ShoppingBag size={13} /> },
  { key: 'salesHistory',  label: 'ປະຫວັດການຂາຍ',         icon: <ClipboardList size={13} /> },
  { key: 'finance',       label: 'ບັນທຶກລາຍຈ່າຍ',        icon: <BookOpen size={13} /> },
  { key: 'inventory',     label: 'ຈັດການສິນຄ້າ',         icon: <Package size={13} /> },
  { key: 'stock',         label: 'ສາງສິນຄ້າ',            icon: <Archive size={13} /> },
  { key: 'employees',     label: 'ພະນັກງານ',             icon: <Users size={13} /> },
  { key: 'settings',      label: 'ຂໍ້ມູນຮ້ານ',           icon: <Store size={13} /> },
];
type FeatKey = typeof FEATURES[number]['key'];
type FeatMap = Record<FeatKey, boolean>;
const ALL_ON  = Object.fromEntries(FEATURES.map(f => [f.key, true]))  as FeatMap;
const ALL_OFF = Object.fromEntries(FEATURES.map(f => [f.key, false])) as FeatMap;

interface StoreItem {
  id: number; storeName: string; location: string;
  status: 'ACTIVE' | 'INACTIVE'; package: 'ພຣີມຽມ' | 'ມາດຕະຖານ';
  customized: boolean; maxUsers: number; features: FeatMap;
}

const STORES: StoreItem[] = [
  { id:1, storeName:'store name', location:'address name', status:'ACTIVE',   package:'ພຣີມຽມ',   customized:true,  maxUsers:10, features:{...ALL_ON} },
  { id:2, storeName:'systory',    location:'phonthun',     status:'ACTIVE',   package:'ພຣີມຽມ',   customized:true,  maxUsers:10, features:{...ALL_ON} },
  { id:3, storeName:'phonthun',   location:'phonthun',     status:'ACTIVE',   package:'ມາດຕະຖານ', customized:true,  maxUsers:5,  features:{...ALL_ON} },
  { id:4, storeName:'ບົ້ມ',       location:'ບົ້ມ',         status:'ACTIVE',   package:'ມາດຕະຖານ', customized:true,  maxUsers:5,  features:{...ALL_ON} },
  { id:5, storeName:'AA',         location:'AA',           status:'INACTIVE', package:'ພຣີມຽມ',   customized:false, maxUsers:10, features:{...ALL_ON} },
  { id:6, storeName:'99',         location:'99',           status:'ACTIVE',   package:'ພຣີມຽມ',   customized:false, maxUsers:10, features:{...ALL_ON} },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 rounded-full transition-colors flex-shrink-0 ${checked ? 'bg-brand-500' : 'bg-slate-200'}`}>
      <span className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform mt-0.5"
        style={{ transform: checked ? 'translateX(18px)' : 'translateX(2px)' }} />
    </button>
  );
}

function StoreAvatar({ name, active }: { name: string; active: boolean }) {
  const colors = active
    ? ['bg-white/20 text-white','bg-white/20 text-white','bg-white/20 text-white']
    : ['bg-brand-100 text-brand-700','bg-emerald-100 text-emerald-700','bg-violet-100 text-violet-700'];
  const idx = name.charCodeAt(0) % 3;
  return (
    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${colors[idx]}`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function AssignPackagePage() {
  const [stores, setStores] = useState<StoreItem[]>(STORES);
  const [selected, setSelected] = useState<StoreItem>(STORES[0]);
  const [search, setSearch] = useState('');

  const filtered = stores.filter(s =>
    s.storeName.toLowerCase().includes(search.toLowerCase()) ||
    s.location.toLowerCase().includes(search.toLowerCase())
  );

  function update(patch: Partial<StoreItem>) {
    const updated = { ...selected, ...patch };
    setSelected(updated);
    setStores(prev => prev.map(s => s.id === selected.id ? updated : s));
  }

  const enabledCount = Object.values(selected.features).filter(Boolean).length;
  const allOn = enabledCount === FEATURES.length;

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brand-50"><Store size={18} className="text-brand-700" /></div>
          <div>
            <h1 className="text-sm font-bold text-brand-700">ປັນແຕ່ງແພັກເກດ</h1>
            <p className="text-xs text-slate-400">ໃຫ້ສິດເຂົ້າເຖິງໝາຍໃຫ້ຮ້ານ ໂດຍບໍ່ປ່ຽນຕ່ຳລາຄາແພັກເກດ.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setSelected({ ...STORES.find(s => s.id === selected.id)! }); toast.info('ກັບຄືນ'); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border border-brand-200 text-slate-600 hover:bg-brand-50 transition-colors">
            <RotateCcw size={13} /> ກັບຄືນ
          </button>
          <button onClick={() => toast.success(`ບັນທຶກ "${selected.storeName}" ສຳເລັດ`)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white bg-brand-700 hover:bg-brand-600 shadow transition-colors">
            <Save size={13} /> ບັນທຶກ
          </button>
        </div>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Store list */}
        <div className="w-60 card p-3 space-y-2 flex flex-col overflow-hidden">
          <div className="relative flex-shrink-0">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ຄົ້ນຫາຮ້ານ"
              className="w-full pl-8 pr-3 py-2 rounded-xl text-xs input-field" />
          </div>
          <div className="flex-1 overflow-y-auto space-y-1">
            {filtered.map(s => {
              const isActive = selected.id === s.id;
              return (
                <button key={s.id} onClick={() => setSelected(s)}
                  className={cn('w-full text-left p-3 rounded-xl transition-colors',
                    isActive ? 'bg-brand-700' : 'hover:bg-brand-50')}>
                  <div className="flex items-center gap-2.5">
                    <StoreAvatar name={s.storeName} active={isActive} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className={cn('text-xs font-semibold truncate', isActive ? 'text-white' : 'text-brand-700')}>{s.storeName}</p>
                        {isActive && <span className="text-white text-[10px] flex-shrink-0">✓</span>}
                      </div>
                      <p className={cn('text-[10px] truncate', isActive ? 'text-brand-200' : 'text-slate-400')}>{s.location}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 flex-wrap mt-2">
                    <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full border',
                      isActive ? 'border-white/20 text-brand-100 bg-white/10' : 'border-brand-200 text-brand-600 bg-brand-50')}>
                      {s.package}
                    </span>
                    {s.customized && (
                      <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full border',
                        isActive ? 'border-white/20 text-brand-200 bg-white/10' : 'border-slate-200 text-slate-400 bg-slate-50')}>
                        ປັນແຕ່ງ
                      </span>
                    )}
                    <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full border',
                      s.status === 'ACTIVE'
                        ? (isActive ? 'border-emerald-300/30 text-emerald-200 bg-emerald-500/20' : 'border-emerald-200 text-emerald-600 bg-emerald-50')
                        : (isActive ? 'border-white/20 text-brand-300' : 'border-slate-200 text-slate-400'))}>
                      {s.status === 'ACTIVE' ? 'ເປີດ' : 'ປິດ'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1 card overflow-hidden flex flex-col">
          {/* Store header */}
          <div className="px-5 py-4 border-b border-brand-100 bg-brand-50/50 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {selected.storeName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-brand-700">{selected.storeName}</p>
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full border font-medium',
                      selected.status === 'ACTIVE'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-50 text-slate-400')}>
                      {selected.status === 'ACTIVE' ? 'ເປີດໃຊ້ງານ' : 'ປິດໃຊ້ງານ'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{selected.location}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {[
                  { label: 'ແພັກເກດ',    value: selected.package },
                  { label: 'ຈຳນວນບັນຊີ',  value: String(selected.maxUsers) },
                  { label: 'ເປີດໃຊ້',     value: `${enabledCount}/${FEATURES.length}` },
                ].map(stat => (
                  <div key={stat.label} className="text-center px-4 py-2 rounded-xl bg-white border border-brand-100">
                    <p className="text-[10px] text-slate-400">{stat.label}</p>
                    <p className="text-sm font-bold text-brand-700">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {/* Package selector */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-brand-50">
              <p className="text-xs font-semibold text-brand-700">ແພັກເກດຂອງຮ້ານ</p>
              <select value={selected.package}
                onChange={e => update({ package: e.target.value as StoreItem['package'] })}
                className="input-field w-auto px-3 py-1.5 text-xs">
                <option>ພຣີມຽມ</option><option>ມາດຕະຖານ</option>
              </select>
            </div>

            {/* Custom toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-brand-50">
              <div>
                <p className="text-xs font-semibold text-brand-700">ສິດເຂົ້າເຖິງໃນປັນແຕ່ງ</p>
                <p className="text-[10px] text-slate-400">ເປີດໃຊ້ຈະໃຫ້ຮ້ານໄດ້ຮັບສິດຈາກທີ່ຕັ້ງ.</p>
              </div>
              <Toggle checked={selected.customized} onChange={v => update({ customized: v })} />
            </div>

            {/* Max users */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-brand-50">
              <div>
                <div className="flex items-center gap-2"><Users size={13} className="text-brand-600" /><p className="text-xs font-semibold text-brand-700">ຈຳນວນບັນຊີຮອງຮັບ</p></div>
                <p className="text-[10px] text-slate-400">ຂີດຈຳກັດໂດຍແພັກເກດ {selected.maxUsers}.</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => update({ maxUsers: Math.max(1, selected.maxUsers - 1) })}
                  className="w-7 h-7 rounded-lg bg-white border border-brand-200 flex items-center justify-center text-brand-700 hover:bg-brand-100 transition-colors">−</button>
                <span className="w-8 text-center text-sm font-bold text-brand-700">{selected.maxUsers}</span>
                <button onClick={() => update({ maxUsers: selected.maxUsers + 1 })}
                  className="w-7 h-7 rounded-lg bg-white border border-brand-200 flex items-center justify-center text-brand-700 hover:bg-brand-100 transition-colors">+</button>
              </div>
            </div>

            {/* Features */}
            <div className="p-3 rounded-xl bg-brand-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-brand-700">ສິດໜ້າທີ່ເຂົ້າເຖິງ</p>
                  <p className="text-[10px] text-slate-400">ເປີດໃຊ້ {enabledCount}/{FEATURES.length}</p>
                </div>
                <button onClick={() => update({ features: allOn ? { ...ALL_OFF } : { ...ALL_ON } })}
                  className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-700 transition-colors">
                  {allOn ? <X size={11}/> : <CheckCheck size={11}/>}
                  {allOn ? 'ປິດທັງໝົດ' : 'ເປີດທັງໝົດ'}
                </button>
              </div>
              <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-brand-500 transition-all"
                  style={{ width: `${(enabledCount / FEATURES.length) * 100}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {FEATURES.map(f => (
                  <div key={f.key}
                    onClick={() => update({ features: { ...selected.features, [f.key]: !selected.features[f.key] } })}
                    className={cn('flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors',
                      selected.features[f.key] ? 'bg-white' : 'bg-slate-100/50 opacity-60')}>
                    <div className="flex items-center gap-2 text-slate-600 min-w-0">
                      <span className="flex-shrink-0">{f.icon}</span>
                      <span className="text-xs truncate">{f.label}</span>
                    </div>
                    <Toggle checked={selected.features[f.key]}
                      onChange={v => update({ features: { ...selected.features, [f.key]: v } })} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
