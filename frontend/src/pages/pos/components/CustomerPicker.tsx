import { useState, useRef, useEffect } from 'react';
import { Search, UserPlus, X, User, Phone, ChevronDown, Camera } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

interface Customer {
  id: string; code: string; name: string; phone: string; email?: string; location?: string; photo?: string;
}

const MOCK_CUSTOMERS: Customer[] = [
  { id: '1', code: 'CUS001', name: 'ທ້າວ ສົມລາຍ ວັງເວ',        phone: '020 5555 1234', email: 'somchai@gmail.com',    location: 'ວຽງຈັນ' },
  { id: '2', code: 'CUS002', name: 'ນາງ ມາລີ ສີຄຳ',            phone: '020 7777 5678', location: 'ສາວນາເຂດ' },
  { id: '3', code: 'CUS003', name: 'ບໍລິສັດ ໂລຈິສຕິກ ລາວ',     phone: '021 212121',    email: 'info@laologistics.la', location: 'ວຽງຈັນ' },
  { id: '4', code: 'CUS004', name: 'ທ້າວ ສົມບູນ ພົມ',           phone: '020 9999 4321', location: 'ຈຳປາສັກ' },
  { id: '5', code: 'CUS005', name: 'ນາງ ອາລິດ ບຸດສະເຫວັນ',     phone: '020 6666 7890', email: 'alid@outlook.com',     location: 'ວຽງຈັນ' },
];

const LAO_PROVINCES = [
  'ນະຄອນຫຼວງວຽງຈັນ','ວຽງຈັນ','ຜົ້ງສາລີ','ຫຼວງນ້ຳທາ','ອຸດົມໄຊ',
  'ບໍ່ແກ້ວ','ຫຼວງພະບາງ','ຫົວພັນ','ໄຊຍະບູລີ','ຊຽງຂວາງ',
  'ບໍລິຄຳໄຊ','ຄຳມ່ວນ','ສາວັນນະເຂດ','ສາລະວັນ','ເຊກອງ',
  'ຈຳປາສັກ','ອັດຕະປື','ໄຊສົມບູນ',
];

const addSchema = z.object({
  name:     z.string().min(1, 'ກະລຸນາໃສ່ຊື່'),
  phone:    z.string().min(8, 'ເບີໂທ 8 ຕົວເລກຂຶ້ນໄປ'),
  email:    z.string().email('ອີເມວບໍ່ຖືກຕ້ອງ').optional().or(z.literal('')),
  gender:   z.enum(['male', 'female', 'company']),
  location: z.string().optional(),
  district: z.string().optional(),
  village:  z.string().optional(),
});
type AddForm = z.infer<typeof addSchema>;

const GENDERS = [
  { value: 'male',    label: 'ຊາຍ' },
  { value: 'female',  label: 'ຍິງ' },
  { value: 'company', label: 'ນິຕິສັກ' },
];

interface Props {
  value: Customer | null;
  onChange: (c: Customer | null) => void;
}

export function CustomerPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [photo, setPhoto] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AddForm>({
    resolver: zodResolver(addSchema),
    defaultValues: { gender: 'male' },
  });

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.code.toLowerCase().includes(search.toLowerCase())
  );

  const closeAdd = () => { setShowAdd(false); setPhoto(null); reset(); };

  const onAddSubmit = async (data: AddForm) => {
    await new Promise(r => setTimeout(r, 400));
    const newC: Customer = {
      id: Date.now().toString(),
      code: `CUS${String(customers.length + 1).padStart(3, '0')}`,
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      location: data.location || undefined,
      photo: photo || undefined,
    };
    setCustomers(prev => [...prev, newC]);
    onChange(newC);
    toast.success('ເພີ່ມລູກຄ້າສຳເລັດ');
    closeAdd();
    setOpen(false);
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => setPhoto(ev.target?.result as string);
    reader.readAsDataURL(f);
  };

  return (
    <>
      <div className="relative" ref={dropRef}>
        {value ? (
          <div className="flex items-center gap-2 px-3 py-2 bg-brand-50 rounded-xl border border-brand-200">
            {value.photo
              ? <img src={value.photo} className="w-7 h-7 rounded-lg object-cover flex-shrink-0" />
              : (
                <div className="w-7 h-7 rounded-lg bg-brand-100 flex items-center justify-center text-brand-700 flex-shrink-0">
                  <User size={13} />
                </div>
              )
            }
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-brand-700 truncate">{value.name}</p>
              <p className="text-[10px] text-slate-400">{value.phone}</p>
            </div>
            <button onClick={() => onChange(null)} className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0">
              <X size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => { setOpen(v => !v); setSearch(''); }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-slate-200 hover:border-brand-300 hover:bg-brand-50/50 transition-all text-left"
          >
            <User size={14} className="text-slate-300 flex-shrink-0" />
            <span className="text-xs text-slate-400 flex-1">ເລືອກລູກຄ້າ</span>
            <ChevronDown size={13} className="text-slate-300 flex-shrink-0" />
          </button>
        )}

        {/* Dropdown */}
        {open && !value && (
          <div className="absolute z-50 top-full mt-1.5 left-0 right-0 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-2 border-b border-slate-50">
              <div className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 rounded-xl">
                <Search size={13} className="text-slate-400 flex-shrink-0" />
                <input
                  autoFocus
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="ຄົ້ນຫາ ຊື່, ເບີໂທ..."
                  className="flex-1 bg-transparent text-xs outline-none text-slate-700 placeholder:text-slate-300"
                />
              </div>
            </div>
            <div className="max-h-52 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">ບໍ່ພົບລູກຄ້າ</p>
              ) : (
                filtered.map(c => (
                  <button
                    key={c.id}
                    onClick={() => { onChange(c); setOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-brand-50 transition-colors text-left"
                  >
                    {c.photo
                      ? <img src={c.photo} className="w-7 h-7 rounded-lg object-cover flex-shrink-0" />
                      : (
                        <div className="w-7 h-7 rounded-lg bg-brand-100 flex items-center justify-center text-brand-700 flex-shrink-0 text-xs font-bold">
                          {c.name.charAt(c.name.indexOf(' ') + 1) || c.name.charAt(0)}
                        </div>
                      )
                    }
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-700 truncate">{c.name}</p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1"><Phone size={9} />{c.phone}</p>
                    </div>
                    <span className="text-[10px] text-slate-300 font-mono">{c.code}</span>
                  </button>
                ))
              )}
            </div>
            <div className="p-2 border-t border-slate-50">
              <button
                onClick={() => { setOpen(false); setShowAdd(true); }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-brand-50 text-brand-600 transition-colors"
              >
                <UserPlus size={13} />
                <span className="text-xs font-medium">ເພີ່ມລູກຄ້າໃໝ່</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add customer modal */}
      <Modal
        open={showAdd}
        onClose={closeAdd}
        title="ເພີ່ມລູກຄ້າໃໝ່"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={closeAdd}>ຍົກເລີກ</Button>
            <Button form="add-cus-form" type="submit" loading={isSubmitting}>ບັນທຶກ</Button>
          </>
        }
      >
        <form id="add-cus-form" onSubmit={handleSubmit(onAddSubmit)} className="space-y-4">
          {/* Photo + name/phone row */}
          <div className="flex gap-4 items-start">
            {/* Photo upload */}
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-1 hover:border-brand-300 hover:bg-brand-50 transition-all overflow-hidden"
              >
                {photo
                  ? <img src={photo} className="w-full h-full object-cover" />
                  : <>
                      <Camera size={20} className="text-slate-300" />
                      <span className="text-[10px] text-slate-300">ຮູບພາບ</span>
                    </>
                }
              </button>
              <button type="button" onClick={() => fileRef.current?.click()}
                className="text-[10px] text-brand-500 hover:underline">
                ຄລິກເພື່ອເລືອກ
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
            </div>

            {/* name + phone */}
            <div className="flex-1 space-y-3">
              <Input
                label="ຊື່ ແລະ ນາມສະກຸນ"
                placeholder="ຊື່ ແລະ ນາມສະກຸນ"
                required
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="ເບີໂທ"
                type="tel"
                placeholder="020-xxxx-xxxx"
                required
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>
          </div>

          {/* gender + email */}
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="ເພດ"
              options={GENDERS}
              required
              error={errors.gender?.message}
              {...register('gender')}
            />
            <Input
              label="ອີເມວ"
              type="email"
              placeholder="name@email.com"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          {/* province + district */}
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="ແຂວງ"
              placeholder="-- ເລືອກແຂວງ --"
              options={LAO_PROVINCES.map(p => ({ value: p, label: p }))}
              {...register('location')}
            />
            <Input
              label="ເມືອງ"
              placeholder="ໃຊ້ເດດຖາ..."
              {...register('district')}
            />
          </div>

          {/* village */}
          <Input
            label="ບ້ານ"
            placeholder="ບ້ານ..."
            {...register('village')}
          />
        </form>
      </Modal>
    </>
  );
}
