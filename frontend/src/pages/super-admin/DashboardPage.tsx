import { Store, Users, CheckCircle2, XCircle, Package, TrendingUp, Crown, Activity, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STORES = [
  { id:1, storeName:'store name', status:'ACTIVE',   package:'ພຣີມຽມ',   location:'address name', joinedAt:'01/06/2026' },
  { id:2, storeName:'systory',    status:'ACTIVE',   package:'ພຣີມຽມ',   location:'phonthun',     joinedAt:'10/06/2026' },
  { id:3, storeName:'phonthun',   status:'ACTIVE',   package:'ມາດຕະຖານ', location:'phonthun',     joinedAt:'12/06/2026' },
  { id:4, storeName:'ບົ້ມ',       status:'ACTIVE',   package:'ມາດຕະຖານ', location:'ບົ້ມ',         joinedAt:'14/06/2026' },
  { id:5, storeName:'AA',         status:'INACTIVE', package:'ພຣີມຽມ',   location:'AA',           joinedAt:'15/06/2026' },
  { id:6, storeName:'99',         status:'ACTIVE',   package:'ພຣີມຽມ',   location:'99',           joinedAt:'18/06/2026' },
];

const MONTHLY = [
  { month:'ມ.ກ', stores:1 }, { month:'ກ.ພ', stores:0 }, { month:'ມ.ນ', stores:1 },
  { month:'ເມ', stores:0 }, { month:'ພ.ພ', stores:2 }, { month:'ມິ', stores:3 },
];

const total   = STORES.length;
const active  = STORES.filter(s => s.status === 'ACTIVE').length;
const inactive= STORES.filter(s => s.status === 'INACTIVE').length;
const premium = STORES.filter(s => s.package === 'ພຣີມຽມ').length;
const standard= STORES.filter(s => s.package === 'ມາດຕະຖານ').length;

function StoreAvatar({ name }: { name: string }) {
  const colors = ['bg-brand-700','bg-emerald-600','bg-violet-600','bg-amber-600','bg-rose-600','bg-cyan-600'];
  const idx = name.charCodeAt(0) % colors.length;
  return (
    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${colors[idx]}`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();

  const maxMonthly = Math.max(...MONTHLY.map(m => m.stores));

  return (
    <div className="space-y-5">
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { icon: <Store size={18}/>,         bg:'bg-brand-50',   ic:'text-brand-600', label:'ຮ້ານທັງໝົດ',  value:total,    sub:'ລົງທະບຽນໃນລະບົບ', extra: null },
          { icon: <CheckCircle2 size={18}/>,   bg:'bg-emerald-50', ic:'text-emerald-600', label:'ເປີດໃຊ້ງານ', value:active,   sub:`${Math.round(active/total*100)}% ຂອງທັງໝົດ`, extra: null },
          { icon: <XCircle size={18}/>,        bg:'bg-red-50',     ic:'text-red-400',   label:'ປິດໃຊ້ງານ', value:inactive, sub:`${Math.round(inactive/total*100)}% ຂອງທັງໝົດ`, extra: null },
          { icon: <Package size={18}/>,        bg:'bg-violet-50',  ic:'text-violet-600', label:'ພຣີມຽມ',    value:premium,  sub:`${standard} ມາດຕະຖານ`, extra: null },
        ].map(c => (
          <div key={c.label} className="card p-4 flex items-center gap-3">
            <div className={`p-2.5 rounded-xl flex-shrink-0 ${c.bg}`}>{<span className={c.ic}>{c.icon}</span>}</div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 leading-none mb-1">{c.label}</p>
              <p className="text-2xl font-bold text-brand-700 leading-none">{c.value}</p>
              <p className="text-[10px] text-slate-400 mt-1">{c.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Middle: chart + package breakdown */}
      <div className="grid grid-cols-3 gap-4">
        {/* Registration trend */}
        <div className="col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-bold text-brand-700">ການລົງທະບຽນ</p>
              <p className="text-xs text-slate-400">ຈຳນວນຮ້ານໃໝ່ຕໍ່ເດືອນ</p>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-xl">
              <TrendingUp size={12} />
              <span className="text-xs font-medium">+{MONTHLY[MONTHLY.length-1].stores} ເດືອນນີ້</span>
            </div>
          </div>
          {/* Bar chart */}
          <div className="flex items-end gap-3 h-28">
            {MONTHLY.map(m => {
              const pct = maxMonthly > 0 ? (m.stores / maxMonthly) * 100 : 0;
              const isCurrent = m.month === 'ມິ';
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-slate-500">{m.stores > 0 ? m.stores : ''}</span>
                  <div className="w-full flex items-end" style={{ height: 80 }}>
                    <div
                      className={`w-full rounded-t-lg transition-all ${isCurrent ? 'bg-brand-600' : 'bg-brand-200'}`}
                      style={{ height: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-medium ${isCurrent ? 'text-brand-700' : 'text-slate-400'}`}>{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Package breakdown */}
        <div className="card p-5 space-y-4">
          <div>
            <p className="text-sm font-bold text-brand-700">ແພັກເກດ</p>
            <p className="text-xs text-slate-400">ການກະຈາຍຂອງແພັກເກດ</p>
          </div>
          {/* Donut-style */}
          <div className="flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-28 h-28">
              <circle cx="50" cy="50" r="35" fill="none" stroke="#e8eef5" strokeWidth="14" />
              <circle cx="50" cy="50" r="35" fill="none" stroke="#1e3a5f" strokeWidth="14"
                strokeDasharray={`${(premium/total)*220} 220`}
                strokeDashoffset="55" strokeLinecap="round" />
              <circle cx="50" cy="50" r="35" fill="none" stroke="#7c3aed" strokeWidth="14"
                strokeDasharray={`${(standard/total)*220} 220`}
                strokeDashoffset={`${55 - (premium/total)*220}`} strokeLinecap="round" />
              <text x="50" y="46" textAnchor="middle" className="text-[10px]" fill="#1e3a5f" fontSize="11" fontWeight="bold">{total}</text>
              <text x="50" y="59" textAnchor="middle" fill="#94a3b8" fontSize="8">ຮ້ານ</text>
            </svg>
          </div>
          <div className="space-y-2">
            {[
              { color:'bg-brand-700', label:'ພຣີມຽມ', count: premium },
              { color:'bg-violet-500', label:'ມາດຕະຖານ', count: standard },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                  <span className="text-xs text-slate-500">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-brand-50 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width:`${(item.count/total)*100}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-brand-700 w-4 text-right">{item.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent stores + quick actions */}
      <div className="grid grid-cols-3 gap-4">
        {/* Recent registrations */}
        <div className="col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-brand-100">
            <div className="flex items-center gap-2">
              <Activity size={15} className="text-brand-500" />
              <p className="text-sm font-bold text-brand-700">ຮ້ານລ່າສຸດ</p>
            </div>
            <button onClick={() => navigate('/super-admin/users')}
              className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-700 transition-colors">
              ທັງໝົດ <ArrowUpRight size={12} />
            </button>
          </div>
          <div className="divide-y divide-brand-50">
            {STORES.slice(-5).reverse().map(s => (
              <div key={s.id} className="flex items-center gap-3 px-5 py-3">
                <StoreAvatar name={s.storeName} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-brand-700 truncate">{s.storeName}</p>
                  <p className="text-xs text-slate-400">{s.location}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    s.package==='ພຣີມຽມ' ? 'bg-violet-50 text-violet-600' : 'bg-brand-50 text-brand-600'}`}>
                    {s.package}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                    s.status==='ACTIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
                    {s.status==='ACTIVE' ? 'ເປີດ' : 'ປິດ'}
                  </span>
                  <span className="text-[10px] text-slate-400">{s.joinedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="card p-5 space-y-3">
          <p className="text-sm font-bold text-brand-700">ທາງລັດ</p>
          {[
            { icon: <Users size={16}/>,     label:'ລົງທະບຽນໃໝ່',         sub:'ລົງທະບຽນຮ້ານ',        path:'/super-admin/users',    bg:'bg-brand-50',   ic:'text-brand-600' },
            { icon: <Crown size={16}/>,     label:'ປັນແຕ່ງສິດ',          sub:'ກຳນົດສິດເຂົ້າເຖິງ',    path:'/super-admin/assign',   bg:'bg-violet-50',  ic:'text-violet-600' },
            { icon: <Package size={16}/>,   label:'ຈັດການແພັກເກດ',        sub:'ຕັ້ງຄ່າ features',    path:'/super-admin/packages', bg:'bg-emerald-50', ic:'text-emerald-600' },
            { icon: <TrendingUp size={16}/>,label:'ລາຄາ ແລະ ຂໍ້ສະເໜີ',   sub:'ຕັ້ງລາຄາ pricing',    path:'/super-admin/pricing',  bg:'bg-amber-50',   ic:'text-amber-600' },
          ].map(a => (
            <button key={a.path} onClick={() => navigate(a.path)}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-brand-50 transition-colors group text-left">
              <div className={`p-2 rounded-xl flex-shrink-0 ${a.bg}`}><span className={a.ic}>{a.icon}</span></div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700 group-hover:text-brand-700 transition-colors">{a.label}</p>
                <p className="text-[10px] text-slate-400">{a.sub}</p>
              </div>
              <ArrowUpRight size={13} className="ml-auto text-slate-300 group-hover:text-brand-500 transition-colors flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
