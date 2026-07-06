import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Phone, Eye, Pencil, Trash2, X, Camera } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useCustomersStore, type Customer } from '@/stores/customersStore';

const LAO_PROVINCES = [
  'ນະຄອນຫຼວງວຽງຈັນ','ວຽງຈັນ','ຜົ້ງສາລີ','ຫຼວງນ້ຳທາ','ອຸດົມໄຊ',
  'ບໍ່ແກ້ວ','ຫຼວງພະບາງ','ຫົວພັນ','ໄຊຍະບູລີ','ຊຽງຂວາງ',
  'ບໍລິຄຳໄຊ','ຄຳມ່ວນ','ສາວັນນະເຂດ','ສາລະວັນ','ເຊກອງ',
  'ຈຳປາສັກ','ອັດຕະປື','ໄຊສົມບູນ',
];

const schema = z.object({
  name:     z.string().min(1, 'ກະລຸນາໃສ່ຊື່'),
  phone:    z.string().min(8, 'ເບີໂທຕ້ອງຖືກຕ້ອງ'),
  email:    z.string().email('ອີເມວບໍ່ຖືກຕ້ອງ').optional().or(z.literal('')),
  gender:   z.enum(['male', 'female', 'company']),
  location: z.string().optional(),
  district: z.string().optional(),
  village:  z.string().optional(),
  type:     z.enum(['ບຸກຄົນ', 'ນິຕິສັກ']),
});
type FormData = z.infer<typeof schema>;

type Tab = 'ALL' | 'ບຸກຄົນ' | 'ນິຕິສັກ';

export default function CustomersPage() {
  const navigate = useNavigate();
  const { customers, add, update, remove, fetch } = useCustomersStore();

  useEffect(() => { fetch(); }, []);

  const [search,       setSearch]       = useState('');
  const [tab,          setTab]          = useState<Tab>('ALL');
  const [page,         setPage]         = useState(1);
  const [showForm,     setShowForm]     = useState(false);
  const [deleting,     setDeleting]     = useState<Customer | null>(null);
  const [editing,      setEditing]      = useState<Customer | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [editPhoto,    setEditPhoto]    = useState<string | null>(null);
  const fileInputRef     = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'ບຸກຄົນ', gender: 'male' },
  });

  const { register: regEdit, handleSubmit: handleEdit, reset: resetEdit, formState: { errors: editErrors, isSubmitting: editSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'ບຸກຄົນ', gender: 'male' },
  });

  function openEdit(c: Customer) {
    setEditing(c);
    setEditPhoto(c.photo || null);
    resetEdit({ name: c.name, phone: c.phone, email: c.email || '', gender: c.gender, location: c.location, district: c.district || '', village: c.village || '', type: c.type });
  }

  const onEditSubmit = async (data: FormData) => {
    if (!editing) return;
    await new Promise(r => setTimeout(r, 300));
    update(editing.id, { ...data, photo: editPhoto || editing.photo });
    toast.success('ແກ້ໄຂຂໍ້ມູນສຳເລັດ');
    setEditing(null); setEditPhoto(null);
  };

  const filtered = customers.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.email?.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
    const matchTab = tab === 'ALL' || c.type === tab;
    return matchSearch && matchTab;
  });

  const paged = filtered;

  const counts = { ALL: customers.length, ບຸກຄົນ: customers.filter(c => c.type === 'ບຸກຄົນ').length, ນິຕິສັກ: customers.filter(c => c.type === 'ນິຕິສັກ').length };

  const onSubmit = async (data: FormData) => {
    await new Promise(r => setTimeout(r, 400));
    add({ ...data, photo: photoPreview || undefined });
    toast.success('ເພີ່ມລູກຄ້າສຳເລັດ');
    reset(); setPhotoPreview(null); setShowForm(false);
  };

  function doDelete(c: Customer) {
    remove(c.id);
    toast.success(`ລົບ ${c.name} ແລ້ວ`);
    setDeleting(null);
  }

  const TABS: { value: Tab; label: string }[] = [
    { value:'ALL',     label:`ທັງໝົດ` },
    { value:'ບຸກຄົນ',  label:`ບຸກຄົນ` },
    { value:'ນິຕິສັກ', label:`ນິຕິສັກ` },
  ];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="ຄົ້ນຫາ ຊື່, ເບີໂທ, ລະຫັດ..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-brand-400" />
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white bg-brand-500 hover:bg-brand-700 shadow transition-colors">
          <Plus size={15} /> ເພີ່ມລູກຄ້າ
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100">
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ລະຫັດ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3">ຊື່ລູກຄ້າ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ເພດ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ເບີໂທ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ແຂວງ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ເມືອງ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ບ້ານ</th>
                <th className="p-3 sticky right-0 bg-white" />
              </tr>
            </thead>
            <tbody>
              {paged.map((c) => (
                <tr key={c.id} onClick={() => navigate(`/customers/${c.id}`)} className="group border-b border-brand-50 hover:bg-brand-50/50 transition-colors cursor-pointer">
                  <td className="p-3 text-xs font-mono text-brand-700 font-semibold whitespace-nowrap">{c.code}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs flex-shrink-0 overflow-hidden">
                        {c.photo
                          ? <img src={c.photo} alt={c.name} className="w-full h-full object-cover" />
                          : c.name.split(' ').filter(Boolean).slice(-2).map(w => w.charAt(0)).join('').slice(0,2)
                        }
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-700 text-sm leading-tight">{c.name}</p>
                        {c.email && <p className="text-xs text-slate-400 truncate">{c.email}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    {c.gender === 'male'    && <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-600 border border-blue-100">ຊາຍ</span>}
                    {c.gender === 'female'  && <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-pink-50 text-pink-500 border border-pink-100">ຍິງ</span>}
                    {c.gender === 'company' && <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">ທຸກຄົນ</span>}
                  </td>
                  <td className="p-3 text-xs text-slate-500 whitespace-nowrap">
                    <div className="flex items-center gap-1"><Phone size={11}/>{c.phone}</div>
                  </td>
                  <td className="p-3 text-xs text-slate-500 whitespace-nowrap">{c.location || '—'}</td>
                  <td className="p-3 text-xs text-slate-500 whitespace-nowrap">{c.district || '—'}</td>
                  <td className="p-3 text-xs text-slate-500 whitespace-nowrap">{c.village || '—'}</td>
                  <td className="p-3 sticky right-0 bg-white group-hover:bg-brand-50/50">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/customers/${c.id}`); }} className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-500 transition-colors"><Eye size={14}/></button>
                      <button onClick={(e) => { e.stopPropagation(); openEdit(c); }} className="p-1.5 rounded-lg hover:bg-brand-50 text-slate-400 hover:text-brand-500 transition-colors"><Pencil size={14}/></button>
                      <button onClick={(e) => { e.stopPropagation(); setDeleting(c); }} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
                    </div>
                  </td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm">ບໍ່ພົບຂໍ້ມູນລູກຄ້າ</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/30">
          <p className="text-xs text-slate-400">ສະແດງ {filtered.length} ລາຍການ</p>
        </div>
      </div>

      {/* Add Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-8 py-5 bg-brand-500">
              <h2 className="text-base font-semibold text-white">ເພີ່ມລູກຄ້າໃໝ່</h2>
              <button onClick={() => { setShowForm(false); reset(); setPhotoPreview(null); }} className="p-1.5 rounded-lg hover:bg-white/20 text-white/80 transition-colors"><X size={18}/></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-8">
              <div className="flex items-start gap-6 mb-6">
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <div onClick={() => fileInputRef.current?.click()}
                    className="w-28 h-28 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-brand-400 transition-colors overflow-hidden bg-slate-50">
                    {photoPreview
                      ? <img src={photoPreview} alt="preview" className="w-full h-full object-cover" />
                      : <div className="flex flex-col items-center gap-1.5 text-slate-300"><Camera size={26}/><span className="text-xs">ຮູບພາບ</span></div>
                    }
                  </div>
                  {photoPreview
                    ? <button type="button" onClick={() => setPhotoPreview(null)} className="text-xs text-red-400 hover:text-red-600 transition-colors">ລົບຮູບ</button>
                    : <span className="text-xs text-slate-300">ຄລິກເພື່ອເລືອກ</span>
                  }
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0]; if (!file) return;
                      const reader = new FileReader();
                      reader.onload = ev => setPhotoPreview(ev.target?.result as string);
                      reader.readAsDataURL(file);
                    }} />
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="label">ຊື່ ແລະ ນາມສະກຸນ *</label>
                    <input {...register('name')} className="input-field" placeholder="ຊື່ ແລະ ນາມສະກຸນ" />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="label">ເບີໂທ *</label>
                    <input {...register('phone')} className="input-field" placeholder="020-xxxx-xxxx" />
                    {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="label">ເພດ *</label>
                  <select {...register('gender')} className="input-field">
                    <option value="male">ຊາຍ</option>
                    <option value="female">ຍິງ</option>
                  </select>
                </div>
                <div>
                  <label className="label">ອີເມວ</label>
                  <input {...register('email')} type="email" className="input-field" placeholder="name@email.com" />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label">ແຂວງ</label>
                  <select {...register('location')} className="input-field">
                    <option value="">-- ເລືອກແຂວງ --</option>
                    {LAO_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">ເມືອງ</label>
                  <input {...register('district')} className="input-field" placeholder="ໄຊເສດຖາ..." />
                </div>
                <div>
                  <label className="label">ບ້ານ</label>
                  <input {...register('village')} className="input-field" placeholder="ບ້ານ..." />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => { setShowForm(false); reset(); setPhotoPreview(null); }}
                  className="px-5 py-2.5 rounded-xl text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">ຍົກເລີກ</button>
                <button type="submit" disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-brand-500 hover:bg-brand-700 shadow transition-colors disabled:opacity-60">
                  {isSubmitting ? 'ກຳລັງບັນທຶກ...' : 'ບັນທຶກ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-8 py-5 bg-brand-500">
              <h2 className="text-base font-semibold text-white">ແກ້ໄຂຂໍ້ມູນລູກຄ້າ</h2>
              <button onClick={() => { setEditing(null); setEditPhoto(null); }} className="p-1.5 rounded-lg hover:bg-white/20 text-white/80 transition-colors"><X size={18}/></button>
            </div>
            <form onSubmit={handleEdit(onEditSubmit)} className="p-8">
              <div className="flex items-start gap-6 mb-6">
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <div onClick={() => editFileInputRef.current?.click()}
                    className="w-28 h-28 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-brand-400 transition-colors overflow-hidden bg-slate-50">
                    {editPhoto
                      ? <img src={editPhoto} alt="preview" className="w-full h-full object-cover" />
                      : <div className="flex flex-col items-center gap-1.5 text-slate-300"><Camera size={26}/><span className="text-xs">ຮູບພາບ</span></div>
                    }
                  </div>
                  {editPhoto
                    ? <button type="button" onClick={() => setEditPhoto(null)} className="text-xs text-red-400 hover:text-red-600 transition-colors">ລົບຮູບ</button>
                    : <span className="text-xs text-slate-300">ຄລິກເພື່ອເລືອກ</span>
                  }
                  <input ref={editFileInputRef} type="file" accept="image/*" className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0]; if (!file) return;
                      const reader = new FileReader();
                      reader.onload = ev => setEditPhoto(ev.target?.result as string);
                      reader.readAsDataURL(file);
                    }} />
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="label">ຊື່ ແລະ ນາມສະກຸນ *</label>
                    <input {...regEdit('name')} className="input-field" />
                    {editErrors.name && <p className="text-xs text-red-500 mt-1">{editErrors.name.message}</p>}
                  </div>
                  <div>
                    <label className="label">ເບີໂທ *</label>
                    <input {...regEdit('phone')} className="input-field" />
                    {editErrors.phone && <p className="text-xs text-red-500 mt-1">{editErrors.phone.message}</p>}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="label">ເພດ *</label>
                  <select {...regEdit('gender')} className="input-field">
                    <option value="male">ຊາຍ</option>
                    <option value="female">ຍິງ</option>
                  </select>
                </div>
                <div>
                  <label className="label">ອີເມວ</label>
                  <input {...regEdit('email')} type="email" className="input-field" />
                </div>
                <div>
                  <label className="label">ແຂວງ</label>
                  <select {...regEdit('location')} className="input-field">
                    <option value="">-- ເລືອກແຂວງ --</option>
                    {LAO_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">ເມືອງ</label>
                  <input {...regEdit('district')} className="input-field" placeholder="ໄຊເສດຖາ..." />
                </div>
                <div>
                  <label className="label">ບ້ານ</label>
                  <input {...regEdit('village')} className="input-field" placeholder="ບ້ານ..." />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => { setEditing(null); setEditPhoto(null); }}
                  className="px-5 py-2.5 rounded-xl text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">ຍົກເລີກ</button>
                <button type="submit" disabled={editSubmitting}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-brand-500 hover:bg-brand-700 shadow transition-colors disabled:opacity-60">
                  {editSubmitting ? 'ກຳລັງບັນທຶກ...' : 'ບັນທຶກ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
              <Trash2 size={20} className="text-red-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-700 mb-1">ຢືນຢັນການລົບ</h3>
            <p className="text-xs text-slate-500 mb-5">ທ່ານຕ້ອງການລົບ <strong>{deleting.name}</strong> ອອກຈາກລະບົບ?</p>
            <div className="flex gap-2 justify-center">
              <button onClick={() => setDeleting(null)} className="px-4 py-2 rounded-xl text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">ຍົກເລີກ</button>
              <button onClick={() => doDelete(deleting)} className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-colors">ລົບ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
