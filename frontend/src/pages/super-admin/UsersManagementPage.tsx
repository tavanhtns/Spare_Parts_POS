import { useState } from 'react';
import { Plus, Search, Pencil, X, Eye, EyeOff, Store, Users, CheckCircle2, XCircle, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StoreUser {
  id: number;
  storeName: string;
  phone: string;
  fullName: string;
  email: string;
  dob: string;
  role: string;
  status: 'ACTIVE' | 'INACTIVE';
  package: 'ພຣີມຽມ' | 'ມາດຕະຖານ' | 'ທົດລອງ';
  customized: boolean;
  location: string;
}

const MOCK: StoreUser[] = [
  { id:1, storeName:'store name', phone:'12345678', fullName:'test',       email:'',              dob:'12/03/4567', role:'ແອດມິນ', status:'ACTIVE',   package:'ພຣີມຽມ',   customized:true,  location:'address name' },
  { id:2, storeName:'systory',    phone:'96225555', fullName:'hathsavanh', email:'h@systory.info', dob:'16/06/2026', role:'ແອດມິນ', status:'ACTIVE',   package:'ພຣີມຽມ',   customized:true,  location:'phonthun' },
  { id:3, storeName:'phonthun',   phone:'96225558', fullName:'systory',    email:'',              dob:'16/01/2018', role:'ແອດມິນ', status:'ACTIVE',   package:'ມາດຕະຖານ', customized:true,  location:'phonthun' },
  { id:4, storeName:'ບົ້ມ',       phone:'11112222', fullName:'test',       email:'',              dob:'15/02/2000', role:'ແອດມິນ', status:'ACTIVE',   package:'ມາດຕະຖານ', customized:true,  location:'ບົ້ມ' },
  { id:5, storeName:'AA',         phone:'22334455', fullName:'AA',         email:'aa@email.com',  dob:'09/06/2026', role:'ແອດມິນ', status:'INACTIVE', package:'ພຣີມຽມ',   customized:false, location:'AA' },
  { id:6, storeName:'99',         phone:'91397605', fullName:'Tah',        email:'tah@systory.info', dob:'18/06/2026', role:'ແອດມິນ', status:'ACTIVE', package:'ພຣີມຽມ',   customized:false, location:'99' },
];

const PACKAGES = ['ພຣີມຽມ', 'ມາດຕະຖານ', 'ທົດລອງ'] as const;

interface FormState {
  storeName: string; phone: string; fullName: string; email: string; dob: string;
  role: string; status: 'ACTIVE' | 'INACTIVE'; package: StoreUser['package'];
  customized: boolean; location: string; password: string;
}
const EMPTY_FORM: FormState = { storeName:'', phone:'', fullName:'', email:'', dob:'', role:'ແອດມິນ', status:'ACTIVE', package:'ພຣີມຽມ', customized:false, location:'', password:'' };

type TabStatus = 'ALL' | 'ACTIVE' | 'INACTIVE';

function StoreAvatar({ name }: { name: string }) {
  const colors = ['bg-brand-700','bg-emerald-600','bg-violet-600','bg-amber-600','bg-rose-600','bg-cyan-600'];
  const idx = name.charCodeAt(0) % colors.length;
  return (
    <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0', colors[idx])}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function UsersManagementPage() {
  const [users, setUsers] = useState<StoreUser[]>(MOCK);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<TabStatus>('ALL');
  const [pkgFilter, setPkgFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StoreUser | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [showPwd, setShowPwd] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const counts = {
    ALL: users.length,
    ACTIVE: users.filter(u => u.status === 'ACTIVE').length,
    INACTIVE: users.filter(u => u.status === 'INACTIVE').length,
    premium: users.filter(u => u.package === 'ພຣີມຽມ').length,
    standard: users.filter(u => u.package === 'ມາດຕະຖານ').length,
  };

  const filtered = users.filter(u => {
    const matchSearch = u.storeName.toLowerCase().includes(search.toLowerCase()) ||
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchTab = tab === 'ALL' || u.status === tab;
    const matchPkg = pkgFilter === 'ALL' || u.package === pkgFilter;
    return matchSearch && matchTab && matchPkg;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function openAdd() { setEditing(null); setForm(EMPTY_FORM); setShowPwd(false); setModalOpen(true); }
  function openEdit(u: StoreUser) {
    setEditing(u);
    setForm({ storeName:u.storeName, phone:u.phone, fullName:u.fullName, email:u.email, dob:u.dob, role:u.role, status:u.status, package:u.package, customized:u.customized, location:u.location, password:'' });
    setShowPwd(false); setModalOpen(true);
  }
  function handleSave() {
    if (!form.storeName || !form.phone || !form.fullName) return;
    if (editing) setUsers(prev => prev.map(u => u.id === editing.id ? { ...u, ...form } : u));
    else setUsers(prev => [...prev, { id: Date.now(), ...form }]);
    setModalOpen(false);
  }

  const TABS: { value: TabStatus; label: string }[] = [
    { value: 'ALL', label: `ທັງໝົດ (${counts.ALL})` },
    { value: 'ACTIVE', label: `ເປີດໃຊ້ (${counts.ACTIVE})` },
    { value: 'INACTIVE', label: `ປິດໃຊ້ (${counts.INACTIVE})` },
  ];

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50"><Store size={20} className="text-brand-600" /></div>
          <div><p className="text-xs text-slate-400">ຮ້ານທັງໝົດ</p><p className="text-2xl font-bold text-brand-700">{counts.ALL}</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50"><CheckCircle2 size={20} className="text-emerald-600" /></div>
          <div><p className="text-xs text-slate-400">ເປີດໃຊ້ງານ</p><p className="text-2xl font-bold text-emerald-600">{counts.ACTIVE}</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-50"><XCircle size={20} className="text-red-400" /></div>
          <div><p className="text-xs text-slate-400">ປິດໃຊ້ງານ</p><p className="text-2xl font-bold text-red-400">{counts.INACTIVE}</p></div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-50"><Package size={20} className="text-violet-600" /></div>
          <div>
            <p className="text-xs text-slate-400">ແພັກເກດ</p>
            <p className="text-sm font-bold text-slate-700">
              <span className="text-brand-700">{counts.premium}</span> ພຣີມຽມ &nbsp;
              <span className="text-slate-500">{counts.standard}</span> ມາດຕະຖານ
            </p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        {/* Status tabs */}
        <div className="flex gap-1 bg-brand-50 p-1 rounded-xl">
          {TABS.map(t => (
            <button key={t.value} onClick={() => { setTab(t.value); setPage(1); }}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                tab === t.value ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-500 hover:text-brand-700')}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Package filter */}
        <select value={pkgFilter} onChange={e => { setPkgFilter(e.target.value); setPage(1); }}
          className="input-field w-auto px-3 py-1.5 text-xs">
          <option value="ALL">ທຸກແພັກເກດ</option>
          {PACKAGES.map(p => <option key={p}>{p}</option>)}
        </select>

        {/* Search */}
        <div className="relative ml-auto">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="ຄົ້ນຫາຮ້ານ, ຊື່, ເບີ..."
            className="pl-9 pr-4 py-2 rounded-xl text-sm outline-none border border-brand-200 bg-white text-slate-700 focus:border-brand-400 w-56" />
        </div>

        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white bg-brand-700 shadow hover:bg-brand-600 transition-colors">
          <Plus size={15} /> ລົງທະບຽນໃໝ່
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100 bg-brand-50/80">
                {['#','ຊື່ຮ້ານ','ເບີໂທ','ຊື່ ແລະ ນາມສະກຸນ','ອີເມວ','ວັນເດືອນປີເກີດ','ສະຖານະ','ແພັກເກດ','ສະຖານທີ່','ຈັດການ'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-50">
              {paged.map((u, i) => (
                <tr key={u.id} className="hover:bg-brand-50/40 transition-colors group">
                  <td className="px-4 py-3 text-slate-300 text-xs">{(page-1)*PAGE_SIZE+i+1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <StoreAvatar name={u.storeName} />
                      <div>
                        <p className="font-semibold text-brand-700 text-sm leading-tight">{u.storeName}</p>
                        {u.customized && <span className="text-[10px] text-brand-400 bg-brand-50 px-1.5 py-0.5 rounded-md">ປັນແຕ່ງ</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 font-mono text-xs">{u.phone}</td>
                  <td className="px-4 py-3 text-slate-700">{u.fullName}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{u.email || '—'}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{u.dob}</td>
                  <td className="px-4 py-3">
                    <span className={cn('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border',
                      u.status==='ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-400 border-slate-200')}>
                      <span className={cn('w-1.5 h-1.5 rounded-full', u.status==='ACTIVE' ? 'bg-emerald-500' : 'bg-slate-300')} />
                      {u.status==='ACTIVE' ? 'ເປີດໃຊ້ງານ' : 'ປິດໃຊ້ງານ'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('inline-block px-2.5 py-0.5 rounded-full text-xs font-medium',
                      u.package==='ພຣີມຽມ' ? 'bg-violet-50 text-violet-700' : u.package==='ມາດຕະຖານ' ? 'bg-brand-50 text-brand-700' : 'bg-amber-50 text-amber-700')}>
                      {u.package}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{u.location || '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => openEdit(u)}
                      className="p-1.5 rounded-lg text-slate-300 group-hover:text-brand-500 hover:bg-brand-50 transition-colors">
                      <Pencil size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr><td colSpan={10} className="text-center py-12 text-slate-400 text-sm">
                  <Store size={32} className="mx-auto mb-2 text-slate-200" />ບໍ່ພົບຂໍ້ມູນ
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-brand-100 bg-brand-50/30">
          <p className="text-xs text-slate-400">
            ສະແດງ {filtered.length===0?0:(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE,filtered.length)} ຈາກ {filtered.length} ຮ້ານ
          </p>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1}
              className="px-3 py-1.5 rounded-lg text-xs border border-brand-200 text-slate-500 hover:bg-brand-50 disabled:opacity-40 transition-colors">ກ່ອນໜ້າ</button>
            {Array.from({length:totalPages},(_,i)=>i+1).map(n=>(
              <button key={n} onClick={()=>setPage(n)}
                className={cn('w-7 h-7 rounded-lg text-xs font-medium transition-colors',
                  n===page ? 'bg-brand-700 text-white' : 'border border-brand-200 text-slate-500 hover:bg-brand-50')}>
                {n}
              </button>
            ))}
            <button onClick={() => setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}
              className="px-3 py-1.5 rounded-lg text-xs border border-brand-200 text-slate-500 hover:bg-brand-50 disabled:opacity-40 transition-colors">ຕໍ່ໄປ</button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-brand-700">
              <h2 className="text-sm font-semibold text-white">{editing ? 'ແກ້ໄຂຂໍ້ມູນຮ້ານ' : 'ລົງທະບຽນຮ້ານໃໝ່'}</h2>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-brand-200 transition-colors"><X size={16} /></button>
            </div>
            <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">ຊື່ຮ້ານ *</label><input value={form.storeName} onChange={e=>setForm(f=>({...f,storeName:e.target.value}))} className="input-field" placeholder="ຊື່ຮ້ານ" /></div>
                <div><label className="label">ເບີໂທ *</label><input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} className="input-field" placeholder="ເບີໂທ" /></div>
              </div>
              <div><label className="label">ຊື່ ແລະ ນາມສະກຸນ *</label><input value={form.fullName} onChange={e=>setForm(f=>({...f,fullName:e.target.value}))} className="input-field" placeholder="ຊື່ ແລະ ນາມສະກຸນ" /></div>
              <div><label className="label">ອີເມວ</label><input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} className="input-field" placeholder="name@email.com" /></div>
              <div className="relative">
                <label className="label">ລະຫັດຜ່ານ{!editing&&' *'}</label>
                <input type={showPwd?'text':'password'} value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}
                  className="input-field pr-10" placeholder={editing?'ປ່ອຍວ່າງຖ້າບໍ່ປ່ຽນ':'ໃສ່ລະຫັດຜ່ານ'} />
                <button type="button" onClick={()=>setShowPwd(v=>!v)} className="absolute right-3 top-8 text-slate-400 hover:text-slate-600">
                  {showPwd?<EyeOff size={15}/>:<Eye size={15}/>}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">ວັນເດືອນປີເກີດ</label><input type="date" value={form.dob} onChange={e=>setForm(f=>({...f,dob:e.target.value}))} className="input-field" /></div>
                <div><label className="label">ສະຖານທີ່ຕັ້ງຮ້ານ</label><input value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))} className="input-field" placeholder="ທີ່ຢູ່" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">ແພັກເກດ</label>
                  <select value={form.package} onChange={e=>setForm(f=>({...f,package:e.target.value as StoreUser['package']}))} className="input-field">
                    {PACKAGES.map(p=><option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">ສະຖານະ</label>
                  <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value as 'ACTIVE'|'INACTIVE'}))} className="input-field">
                    <option value="ACTIVE">ເປີດໃຊ້ງານ</option>
                    <option value="INACTIVE">ປິດໃຊ້ງານ</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-brand-50 rounded-xl">
                <div>
                  <p className="text-xs font-semibold text-brand-700">ປັນແຕ່ງສິດ</p>
                  <p className="text-[10px] text-slate-400">ອະນຸຍາດໃຫ້ Super Admin ປ່ຽນສິດໄດ້</p>
                </div>
                <button type="button" onClick={()=>setForm(f=>({...f,customized:!f.customized}))}
                  className={`relative inline-flex h-5 w-9 rounded-full transition-colors ${form.customized?'bg-brand-500':'bg-slate-200'}`}>
                  <span className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform mt-0.5"
                    style={{transform:form.customized?'translateX(18px)':'translateX(2px)'}} />
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-4 border-t border-brand-100">
              <button onClick={()=>setModalOpen(false)} className="px-4 py-2 rounded-xl text-sm border border-brand-200 text-slate-600 hover:bg-brand-50 transition-colors">ຍົກເລີກ</button>
              <button onClick={handleSave} className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-brand-700 hover:bg-brand-600 shadow transition-colors">ບັນທຶກ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
