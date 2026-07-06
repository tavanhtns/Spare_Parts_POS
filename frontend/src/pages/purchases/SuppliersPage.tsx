import { useState } from 'react';
import { Truck, Plus, Search, Edit2, Trash2, Phone, MapPin, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  address: string;
  note: string;
}

const MOCK_SUPPLIERS: Supplier[] = [
  { id: 'S001', name: 'ບໍລິສັດ ໂຕໂຍຕ້າ ລາວ',  contact: 'ສົມສັກ',  phone: '020-5551-1234', address: 'ນະຄອນຫຼວງວຽງຈັນ', note: 'ອາໄຫຼ່ Toyota ທາງການ' },
  { id: 'S002', name: 'ບໍລິສັດ Honda Lao',      contact: 'ສົມໃຈ',    phone: '020-5552-5678', address: 'ສີໂຄດຕະບອງ', note: 'ອາໄຫຼ່ Honda' },
  { id: 'S003', name: 'ຮ້ານ ອາໄຫຼ່ ABC',         contact: 'ທ. ອານ',  phone: '030-2221-9999', address: 'ໄຊທານີ', note: '' },
  { id: 'S004', name: 'ຮ້ານ ອາໄຫຼ່ XYZ',         contact: 'ທ. ບຸນ',  phone: '030-3332-8888', address: 'ຈັນທະບູລີ', note: 'ຊື້ຂາຍສ່ງ' },
  { id: 'S005', name: 'ບໍລິສັດ Mitsubishi Lao', contact: 'ນ. ມາລີ', phone: '021-7774-4444', address: 'ສາຍລົມ', note: '' },
];

const schema = z.object({
  name:    z.string().min(1, 'ກະລຸນາໃສ່ຊື່'),
  contact: z.string().min(1, 'ກະລຸນາໃສ່ຜູ້ຕິດຕໍ່'),
  phone:   z.string().min(1, 'ກະລຸນາໃສ່ເບີໂທ'),
  address: z.string().optional().default(''),
  note:    z.string().optional().default(''),
});
type FormData = z.infer<typeof schema>;

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const filtered = suppliers.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.contact.toLowerCase().includes(search.toLowerCase()) ||
    s.phone.includes(search)
  );

  function openAdd() {
    setEditing(null);
    reset({ name: '', contact: '', phone: '', address: '', note: '' });
    setModalOpen(true);
  }

  function openEdit(s: Supplier) {
    setEditing(s);
    reset({ name: s.name, contact: s.contact, phone: s.phone, address: s.address, note: s.note });
    setModalOpen(true);
  }

  function onSubmit(data: FormData) {
    if (editing) {
      setSuppliers(prev => prev.map(s => s.id === editing.id ? { ...s, ...data } : s));
      toast.success('ແກ້ໄຂຜູ້ສະໜອງສຳເລັດ');
    } else {
      setSuppliers(prev => [...prev, { id: `S${String(Date.now()).slice(-3)}`, ...data }]);
      toast.success('ເພີ່ມຜູ້ສະໜອງສຳເລັດ');
    }
    setModalOpen(false);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setSuppliers(prev => prev.filter(s => s.id !== deleteTarget.id));
    toast.success('ລຶບຜູ້ສະໜອງແລ້ວ');
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-4">
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <Input
            placeholder="ຄົ້ນຫາຊື່, ຜູ້ຕິດຕໍ່, ເບີໂທ..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            leftIcon={<Search size={15} />}
            className="max-w-xs"
          />
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white bg-brand-500 hover:bg-brand-700 shadow transition-colors whitespace-nowrap">
            <Plus size={15} /> ເພີ່ມຜູ້ສະໜອງ
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map(s => (
            <div key={s.id} className="border border-brand-100 rounded-2xl p-4 space-y-2 hover:border-brand-300 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-brand-50"><Truck size={16} className="text-brand-600" /></div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 leading-tight">{s.name}</p>
                    <p className="text-xs text-slate-400">{s.id}</p>
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                    <Edit2 size={13} />
                  </button>
                  <button onClick={() => setDeleteTarget(s)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="space-y-1 pl-10">
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Phone size={11} className="text-slate-400" />{s.contact} · {s.phone}
                </p>
                {s.address && (
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <MapPin size={11} className="text-slate-400" />{s.address}
                  </p>
                )}
                {s.note && <p className="text-xs text-slate-400 italic">{s.note}</p>}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full text-center text-slate-400 text-sm py-8">ບໍ່ພົບຂໍ້ມູນ</p>
          )}
        </div>
      </div>

      {/* Add/Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'ແກ້ໄຂຜູ້ສະໜອງ' : 'ເພີ່ມຜູ້ສະໜອງ'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>ຍົກເລີກ</Button>
            <Button onClick={handleSubmit(onSubmit)}>{editing ? 'ບັນທຶກ' : 'ເພີ່ມ'}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input label="ຊື່ຜູ້ສະໜອງ *" error={errors.name?.message} {...register('name')} />
          <Input label="ຜູ້ຕິດຕໍ່ *" error={errors.contact?.message} {...register('contact')} />
          <Input label="ເບີໂທ *" error={errors.phone?.message} {...register('phone')} />
          <Input label="ທີ່ຢູ່" {...register('address')} />
          <div>
            <label className="label">ໝາຍເຫດ</label>
            <textarea rows={2} className="input-field resize-none" {...register('note')} />
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="ຢືນຢັນລຶບ"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>ຍົກເລີກ</Button>
            <Button variant="danger" onClick={confirmDelete}>ລຶບ</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">ທ່ານຕ້ອງການລຶບ <strong>{deleteTarget?.name}</strong> ອອກບໍ?</p>
      </Modal>
    </div>
  );
}
