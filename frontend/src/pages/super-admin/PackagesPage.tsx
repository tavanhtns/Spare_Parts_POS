import { useState } from 'react';
import {
  BarChart2, TrendingDown, ShoppingBag, ClipboardList,
  BookOpen, Package, Archive, Users, Store, RotateCcw, Save, CheckCheck, X,
} from 'lucide-react';
import { toast } from 'sonner';

const FEATURES = [
  { key: 'salesReport',   label: 'ລາຍງານການຂາຍ',         icon: <BarChart2 size={14} /> },
  { key: 'financeReport', label: 'ລາຍງານລາຍຮັບ-ລາຍຈ່າຍ',  icon: <TrendingDown size={14} /> },
  { key: 'pos',           label: 'ໜ້າຂາຍ',               icon: <ShoppingBag size={14} /> },
  { key: 'salesHistory',  label: 'ປະຫວັດການຂາຍ',          icon: <ClipboardList size={14} /> },
  { key: 'finance',       label: 'ບັນທຶກລາຍຈ່າຍ',         icon: <BookOpen size={14} /> },
  { key: 'inventory',     label: 'ຈັດການສິນຄ້າ',          icon: <Package size={14} /> },
  { key: 'stock',         label: 'ສາງສິນຄ້າ',             icon: <Archive size={14} /> },
  { key: 'employees',     label: 'ພະນັກງານ',              icon: <Users size={14} /> },
  { key: 'settings',      label: 'ຂໍ້ມູນຮ້ານ',            icon: <Store size={14} /> },
];
type FeatKey = typeof FEATURES[number]['key'];
const ALL_ON  = Object.fromEntries(FEATURES.map(f => [f.key, true]))  as Record<FeatKey, boolean>;
const ALL_OFF = Object.fromEntries(FEATURES.map(f => [f.key, false])) as Record<FeatKey, boolean>;

interface PkgConfig {
  name: string; label: string; color: string; badge: string;
  maxUsers: number; features: Record<FeatKey, boolean>;
}

const DEFAULT: PkgConfig[] = [
  { name:'standard', label:'ມາດຕະຖານ', color:'brand',  badge:'⭐', maxUsers:5,  features:{...ALL_ON} },
  { name:'premium',  label:'ພຣີມຽມ',   color:'violet', badge:'👑', maxUsers:10, features:{...ALL_ON} },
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

function PkgCard({ pkg, onChange }: { pkg: PkgConfig; onChange: (p: PkgConfig) => void }) {
  const count   = Object.values(pkg.features).filter(Boolean).length;
  const allOn   = count === FEATURES.length;
  const isViolet = pkg.color === 'violet';

  return (
    <div className="flex-1 card overflow-hidden">
      {/* Card header */}
      <div className={`px-5 py-4 flex items-center justify-between ${isViolet ? 'bg-violet-600' : 'bg-brand-700'}`}>
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{pkg.badge}</span>
          <div>
            <p className="text-sm font-bold text-white">{pkg.label}</p>
            <p className="text-[10px] text-white/60">ກຳນົດການໃຊ້ງານຂອງແພັກເກດ</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-white/60 leading-none">ເປີດໃຊ້</p>
          <p className="text-lg font-bold text-white leading-tight">{count}<span className="text-xs font-normal text-white/60">/{FEATURES.length}</span></p>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* User count */}
        <div className="flex items-center justify-between p-3 bg-brand-50 rounded-xl">
          <div className="flex items-center gap-2 text-brand-700">
            <Users size={14} />
            <span className="text-xs font-medium">ຈຳນວນບັນຊີທີ່ຮອງຮັບ</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onChange({ ...pkg, maxUsers: Math.max(1, pkg.maxUsers - 1) })}
              className="w-7 h-7 rounded-lg bg-white border border-brand-200 flex items-center justify-center text-brand-700 font-bold hover:bg-brand-50 transition-colors">−</button>
            <span className="w-8 text-center text-sm font-bold text-brand-700">{pkg.maxUsers}</span>
            <button onClick={() => onChange({ ...pkg, maxUsers: pkg.maxUsers + 1 })}
              className="w-7 h-7 rounded-lg bg-white border border-brand-200 flex items-center justify-center text-brand-700 font-bold hover:bg-brand-50 transition-colors">+</button>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-600">ໜ້າທີ່ເປີດໃຊ້</span>
            <button onClick={() => onChange({ ...pkg, features: allOn ? {...ALL_OFF} : {...ALL_ON} })}
              className="flex items-center gap-1 text-[10px] text-brand-500 hover:text-brand-700 transition-colors">
              {allOn ? <X size={10}/> : <CheckCheck size={10}/>}
              {allOn ? 'ປິດທັງໝົດ' : 'ເປີດທັງໝົດ'}
            </button>
          </div>
          <div className="w-full h-1.5 bg-brand-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${isViolet ? 'bg-violet-500' : 'bg-brand-500'}`}
              style={{ width: `${(count / FEATURES.length) * 100}%` }} />
          </div>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-2 gap-1.5">
          {FEATURES.map(f => (
            <div key={f.key}
              className={`flex items-center justify-between px-3 py-2 rounded-xl transition-colors cursor-pointer
                ${pkg.features[f.key] ? 'bg-brand-50' : 'bg-slate-50 opacity-60'}`}
              onClick={() => onChange({ ...pkg, features: { ...pkg.features, [f.key]: !pkg.features[f.key] } })}>
              <div className="flex items-center gap-2 text-slate-600 min-w-0">
                <span className="flex-shrink-0">{f.icon}</span>
                <span className="text-xs truncate">{f.label}</span>
              </div>
              <Toggle checked={pkg.features[f.key]}
                onChange={v => onChange({ ...pkg, features: { ...pkg.features, [f.key]: v } })} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PackagesPage() {
  const [packages, setPackages] = useState<PkgConfig[]>(DEFAULT);

  return (
    <div className="space-y-4 flex flex-col h-full">
      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brand-50"><Package size={18} className="text-brand-700" /></div>
          <div>
            <h1 className="text-sm font-bold text-brand-700">ການຈັດການແພັກເກດ</h1>
            <p className="text-xs text-slate-400">ກຳນົດໜ້າທີ່ໃຊ້ໄດ້ ແລະ ຈຳນວນບັນຊີ</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setPackages(DEFAULT.map(p => ({ ...p, features: { ...ALL_ON } }))); toast.info('ຣີເຊັດແລ້ວ'); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs border border-brand-200 text-slate-600 hover:bg-brand-50 transition-colors">
            <RotateCcw size={13} /> ຄ່າເລີ່ມຕົ້ນ
          </button>
          <button onClick={() => toast.success('ບັນທຶກສຳເລັດ')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white bg-brand-700 hover:bg-brand-600 shadow transition-colors">
            <Save size={13} /> ບັນທຶກ
          </button>
        </div>
      </div>

      <div className="flex gap-4 flex-1">
        {packages.map((pkg, i) => (
          <PkgCard key={pkg.name} pkg={pkg}
            onChange={p => setPackages(prev => prev.map((x, j) => j === i ? p : x))} />
        ))}
      </div>
    </div>
  );
}
