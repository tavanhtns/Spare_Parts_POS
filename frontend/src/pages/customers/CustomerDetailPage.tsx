import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Trash2, User, Phone, Mail, MapPin, Hash,
  UserCircle2, Building2, X, Camera, ShoppingBag, CreditCard, Calendar,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useCustomersStore } from '@/stores/customersStore';

/* ─── Types ─────────────────────────────────────────────── */
interface SaleRecord {
  id: string; billNo: string; items: number; total: number; date: string; paidStatus: 'ຈ່າຍແລ້ວ' | 'ຄ້າງຈ່າຍ';
}
interface PaymentRecord {
  id: string; ref: string; amount: number; method: 'ເງິນສົດ' | 'ໂອນ' | 'QR'; date: string;
}
interface Customer {
  id: string; code: string; name: string; gender: 'male' | 'female' | 'company';
  phone: string; email?: string; location: string; district?: string; village?: string;
  photo?: string; sales: SaleRecord[]; payments: PaymentRecord[];
}

/* ─── Mock data ──────────────────────────────────────────── */
const MOCK_DB: Record<string, Customer> = {
  CUS001: {
    id: 'CUS001', code: 'CUS001', name: 'ທ້າວ ສົມລາຍ ວັງເວ', gender: 'male',
    phone: '020 5555 1234', email: 'somchai@gmail.com', location: 'ວຽງຈັນ', district: 'ໄຊເສດຖາ', village: 'ບ້ານໂພນທັນ',
    sales: [
      { id: 's1', billNo: 'SL2024001', items: 3, total: 450000, date: '2024-06-10', paidStatus: 'ຈ່າຍແລ້ວ' },
      { id: 's2', billNo: 'SL2024018', items: 1, total: 120000, date: '2024-05-22', paidStatus: 'ຈ່າຍແລ້ວ' },
      { id: 's3', billNo: 'SL2024035', items: 5, total: 890000, date: '2024-04-15', paidStatus: 'ຄ້າງຈ່າຍ' },
    ],
    payments: [
      { id: 'p1', ref: 'PAY2024001', amount: 450000, method: 'ເງິນສົດ', date: '2024-06-10' },
      { id: 'p2', ref: 'PAY2024012', amount: 120000, method: 'ໂອນ',     date: '2024-05-22' },
    ],
  },
  CUS002: { id: 'CUS002', code: 'CUS002', name: 'ນາງ ມາລີ ສີຄຳ',       gender: 'female',  phone: '020 7777 5678', email: '',                     location: 'ສາວັນນະເຂດ', sales: [], payments: [] },
  CUS003: { id: 'CUS003', code: 'CUS003', name: 'ບໍລິສັດ ໂລຈິສຕິກ ລາວ', gender: 'company', phone: '021 212121',    email: 'info@laologistics.la', location: 'ນະຄອນຫຼວງວຽງຈັນ', sales: [], payments: [] },
  CUS004: { id: 'CUS004', code: 'CUS004', name: 'ທ້າວ ສົມບູນ ພົມ',       gender: 'male',    phone: '020 9999 4321', email: '',                     location: 'ຈຳປາສັກ', sales: [], payments: [] },
  CUS005: { id: 'CUS005', code: 'CUS005', name: 'ນາງ ອາລິດ ບຸດສະເຫວັນ', gender: 'female',  phone: '020 6666 7890', email: 'alid@outlook.com',     location: 'ນະຄອນຫຼວງວຽງຈັນ', sales: [], payments: [] },
};

const LAO_PROVINCES = [
  'ນະຄອນຫຼວງວຽງຈັນ','ວຽງຈັນ','ຜົ້ງສາລີ','ຫຼວງນ້ຳທາ','ອຸດົມໄຊ',
  'ບໍ່ແກ້ວ','ຫຼວງພະບາງ','ຫົວພັນ','ໄຊຍະບູລີ','ຊຽງຂວາງ',
  'ບໍລິຄຳໄຊ','ຄຳມ່ວນ','ສາວັນນະເຂດ','ສາລະວັນ','ເຊກອງ',
  'ຈຳປາສັກ','ອັດຕະປື','ໄຊສົມບູນ',
];

function getInitials(name: string, gender: string) {
  if (gender === 'company') return name.charAt(0);
  return name.split(' ').filter(Boolean).slice(-2).map(w => w.charAt(0)).join('').slice(0, 2);
}
function fmtMoney(n: number) { return '₭' + n.toLocaleString(); }

const GENDER_LABEL: Record<string, string> = { male: 'ຊາຍ', female: 'ຍິງ', company: 'ບໍລິສັດ' };
const TYPE_LABEL: Record<string, string>   = { male: 'ບຸກຄົນ', female: 'ບຸກຄົນ', company: 'ນິຕິສັກ' };

/* ─── Schema ─────────────────────────────────────────────── */
const schema = z.object({
  name:     z.string().min(1, 'ກະລຸນາໃສ່ຊື່'),
  phone:    z.string().min(8, 'ເບີໂທຕ້ອງຖືກຕ້ອງ'),
  email:    z.string().email('ອີເມວບໍ່ຖືກຕ້ອງ').optional().or(z.literal('')),
  gender:   z.enum(['male', 'female', 'company']),
  location: z.string().optional(),
  district: z.string().optional(),
  village:  z.string().optional(),
});
type FormData = z.infer<typeof schema>;
type HistoryTab = 'sales' | 'payments';

/* ─── Page ───────────────────────────────────────────────── */
export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [histTab, setHistTab] = useState<HistoryTab>('sales');
  const [editing, setEditing] = useState(false);
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement>(null);

  const { customers, loading, fetch, update } = useCustomersStore();
  useEffect(() => { if (customers.length === 0) fetch(); }, []);

  const storeCustomer = customers.find(c => c.id === id);
  const mockDetail = storeCustomer ? (MOCK_DB[storeCustomer.code] ?? null) : (id ? MOCK_DB[id] ?? null : null);

  const [db, setDb] = useState(MOCK_DB);
  const customer: Customer | undefined = storeCustomer
    ? { ...mockDetail, ...storeCustomer, sales: mockDetail?.sales ?? [], payments: mockDetail?.payments ?? [] } as Customer
    : Object.values(db).find(c => c.id === id);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  function openEdit() {
    if (!customer) return;
    setPhoto(customer.photo);
    reset({
      name: customer.name, phone: customer.phone,
      email: customer.email ?? '',
      gender: customer.gender,
      location: customer.location ?? '',
      district: customer.district ?? '',
      village: customer.village ?? '',
    });
    setEditing(true);
  }

  async function onSave(data: FormData) {
    if (!customer) return;
    try {
      await update(customer.id, {
        ...data,
        type: customer.gender === 'company' ? 'ນິຕິສັກ' : 'ບຸກຄົນ',
        photo: photo ?? customer.photo,
      });
      setEditing(false);
      toast.success('ບັນທຶກສຳເລັດ');
    } catch {
      toast.error('ບັນທຶກລົ້ມເຫລວ');
    }
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPhoto(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  if (loading && !customer) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400 gap-2">
        <div className="w-5 h-5 rounded-full border-2 border-brand-300 border-t-brand-600 animate-spin" />
        <p className="text-sm">ກຳລັງໂຫຼດ...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-3">
        <User size={40} className="opacity-30" />
        <p>ບໍ່ພົບຂໍ້ມູນລູກຄ້າ</p>
        <button onClick={() => navigate('/customers')} className="text-brand-500 text-sm hover:underline">← ກັບຄືນ</button>
      </div>
    );
  }

  const isCompany = customer.gender === 'company';
  const totalSpent = customer.sales.reduce((s, r) => s + r.total, 0);
  const lastSale = customer.sales[0]?.date ?? null;

  return (
    <div className="space-y-5">

      {/* ── Back bar ── */}
      <div className="flex items-center gap-2">
        <button onClick={() => navigate('/customers')}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors">
          <ArrowLeft size={15} /> ລູກຄ້າ
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-sm text-slate-600 font-medium">{customer.name}</span>
      </div>

      {/* ── Hero ── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {customer.photo
              ? <img src={customer.photo} alt={customer.name} className="w-16 h-16 rounded-2xl object-cover" />
              : (
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold bg-brand-100 text-brand-700">
                  {getInitials(customer.name, customer.gender)}
                </div>
              )
            }
          </div>

          {/* Name + badges */}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-slate-800 leading-tight truncate">{customer.name}</h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="font-mono text-xs text-brand-700 bg-brand-50 px-2 py-0.5 rounded-lg">{customer.code}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-center px-4 py-2.5 rounded-xl bg-brand-50">
              <p className="text-xs text-slate-400 whitespace-nowrap">ຈຳນວນຊື້</p>
              <p className="text-lg font-bold text-brand-700">{customer.sales.length}</p>
            </div>
            <div className="text-center px-4 py-2.5 rounded-xl bg-emerald-50">
              <p className="text-xs text-slate-400 whitespace-nowrap">ຍອດລວມ</p>
              <p className="text-sm font-bold text-emerald-600">{fmtMoney(totalSpent)}</p>
            </div>
            {lastSale && (
              <div className="text-center px-4 py-2.5 rounded-xl bg-slate-50">
                <p className="text-xs text-slate-400 whitespace-nowrap">ຊື້ລ່າສຸດ</p>
                <p className="text-sm font-bold text-slate-600">{lastSale}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={openEdit}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-brand-500 border border-brand-500 hover:bg-brand-50 transition-colors">
              <Pencil size={13} /> ແກ້ໄຂ
            </button>
            <button className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 border border-slate-200 transition-colors">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Body: 2-col ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left: profile info */}
        <div className="space-y-4">

          {/* Contact */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4">ຂໍ້ມູນຕິດຕໍ່</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                  <Phone size={13} className="text-brand-500" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">ເບີໂທ</p>
                  <p className="text-sm font-medium text-slate-700">{customer.phone}</p>
                </div>
              </div>
              {customer.email && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                    <Mail size={13} className="text-brand-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">ອີເມວ</p>
                    <p className="text-sm font-medium text-slate-700 truncate">{customer.email}</p>
                  </div>
                </div>
              )}
              {customer.location && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                    <MapPin size={13} className="text-brand-500" />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">ທີ່ຢູ່</p>
                    <p className="text-sm font-medium text-slate-700">
                      {[customer.village, customer.district, customer.location].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4 flex items-center gap-1.5">
              <Hash size={11} /> ຂໍ້ມູນທົ່ວໄປ
            </h3>
            <div className="space-y-0">
              {[
                { label: 'ລະຫັດລູກຄ້າ', value: customer.code, mono: true },
                ...(!isCompany ? [{ label: 'ເພດ', value: GENDER_LABEL[customer.gender] }] : []),
                ...(customer.location ? [{ label: 'ແຂວງ', value: customer.location }] : []),
                ...(customer.district ? [{ label: 'ເມືອງ', value: customer.district }] : []),
                ...(customer.village  ? [{ label: 'ບ້ານ',  value: customer.village  }] : []),
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                  <span className="text-xs text-slate-400">{row.label}</span>
                  <span className={`text-xs font-medium ${(row as { mono?: boolean }).mono ? 'font-mono text-brand-700' : 'text-slate-700'}`}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile stats */}
          <div className="md:hidden grid grid-cols-2 gap-3">
            <div className="bg-brand-50 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">ຈຳນວນຊື້</p>
              <p className="text-2xl font-bold text-brand-700">{customer.sales.length}</p>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">ຍອດລວມ</p>
              <p className="text-base font-bold text-emerald-600">{fmtMoney(totalSpent)}</p>
            </div>
          </div>
        </div>

        {/* Right: history */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            {([
              { key: 'sales',    label: 'ປະຫວັດການຂາຍ',  count: customer.sales.length,    icon: <ShoppingBag size={13} /> },
              { key: 'payments', label: 'ປະຫວັດການຊຳລະ', count: customer.payments.length, icon: <CreditCard size={13} /> },
            ] as { key: HistoryTab; label: string; count: number; icon: React.ReactNode }[]).map(t => (
              <button key={t.key} onClick={() => setHistTab(t.key)}
                className={cn(
                  'flex items-center gap-2 px-5 py-4 text-xs font-medium border-b-2 -mb-px transition-colors',
                  histTab === t.key
                    ? 'border-brand-500 text-brand-500'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                )}>
                {t.icon}
                {t.label}
                <span className={cn(
                  'px-1.5 py-0.5 rounded-full text-[10px] font-bold',
                  histTab === t.key ? 'bg-brand-100 text-brand-600' : 'bg-slate-100 text-slate-400'
                )}>{t.count}</span>
              </button>
            ))}
          </div>

          {/* Sales table */}
          {histTab === 'sales' && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100">
                    {['ເລກບິນ','ຈຳນວນສິນຄ້າ','ຍອດລວມ','ວັນທີ','ສະຖານະ'].map(h => (
                      <th key={h} className="px-5 py-3 text-left font-semibold text-slate-400 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {customer.sales.length === 0
                    ? (
                      <tr>
                        <td colSpan={5} className="py-16 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-300">
                            <ShoppingBag size={28} className="opacity-40" />
                            <p className="text-xs">ບໍ່ມີຂໍ້ມູນການຂາຍ</p>
                          </div>
                        </td>
                      </tr>
                    )
                    : customer.sales.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-brand-500">{s.billNo}</td>
                        <td className="px-5 py-3.5 text-slate-600">{s.items} ລາຍການ</td>
                        <td className="px-5 py-3.5 font-bold text-slate-700">{fmtMoney(s.total)}</td>
                        <td className="px-5 py-3.5 text-slate-400">{s.date}</td>
                        <td className="px-5 py-3.5">
                          <span className={cn('px-2.5 py-1 rounded-full text-[10px] font-semibold',
                            s.paidStatus === 'ຈ່າຍແລ້ວ' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
                          )}>• {s.paidStatus}</span>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          )}

          {/* Payments table */}
          {histTab === 'payments' && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100">
                    {['ເລກອ້າງອີງ','ຍອດຊຳລະ','ວິທີຊຳລະ','ວັນທີ'].map(h => (
                      <th key={h} className="px-5 py-3 text-left font-semibold text-slate-400 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {customer.payments.length === 0
                    ? (
                      <tr>
                        <td colSpan={4} className="py-16 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-300">
                            <CreditCard size={28} className="opacity-40" />
                            <p className="text-xs">ບໍ່ມີຂໍ້ມູນການຊຳລະ</p>
                          </div>
                        </td>
                      </tr>
                    )
                    : customer.payments.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-brand-500">{p.ref}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-700">{fmtMoney(p.amount)}</td>
                        <td className="px-5 py-3.5">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-600">{p.method}</span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-400">{p.date}</td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Edit modal ── */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800">ແກ້ໄຂຂໍ້ມູນລູກຄ້າ</h2>
              <button onClick={() => setEditing(false)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSave)} className="space-y-5">
              <div className="flex gap-5 items-start">
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <div className="w-28 h-28 rounded-2xl bg-brand-50 border-2 border-dashed border-brand-200 overflow-hidden flex items-center justify-center relative group cursor-pointer"
                    onClick={() => fileRef.current?.click()}>
                    {photo
                      ? <img src={photo} className="w-full h-full object-cover" alt="" />
                      : <div className="text-3xl font-bold text-brand-300">{getInitials(customer.name, customer.gender)}</div>
                    }
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Camera size={20} className="text-white" />
                    </div>
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
                  <span className="text-[11px] text-slate-400">ກົດເພື່ອອັບໂຫຼດ</span>
                </div>

                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">ຊື່-ນາມສະກຸນ <span className="text-red-500">*</span></label>
                    <input {...register('name')} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">ເບີໂທ <span className="text-red-500">*</span></label>
                    <input {...register('phone')} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                    {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">ເພດ</label>
                    <select {...register('gender')} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100">
                      <option value="male">ຊາຍ</option>
                      <option value="female">ຍິງ</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ອີເມວ</label>
                  <input {...register('email')} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ແຂວງ</label>
                  <select {...register('location')} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100">
                    <option value="">-- ເລືອກແຂວງ --</option>
                    {LAO_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ເມືອງ</label>
                  <input {...register('district')} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ບ້ານ</label>
                  <input {...register('village')} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditing(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  ຍົກເລີກ
                </button>
                <button type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-500 text-white text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm">
                  ບັນທຶກ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
