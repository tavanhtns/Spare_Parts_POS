import { useState } from 'react';
import { Plus, Search, Phone, Star } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import type { Customer } from '@pos/shared';

const MOCK: Customer[] = [
  { customerId: 'c1', tenantId: 't1', name: 'ທ. ສົມສາກ', phone: '020-5555-0001', address: 'ວຽງຈັນ', points: 1250, totalPurchase: 4500000, purchaseCount: 12, isActive: true, createdAt: '2026-01-15T08:00:00Z', updatedAt: '2026-06-01T10:00:00Z' },
  { customerId: 'c2', tenantId: 't1', name: 'ນ. ບຸດສະດີ', phone: '030-7777-0002', address: 'ສາວນາເຂດ', points: 320, totalPurchase: 980000, purchaseCount: 4, isActive: true, createdAt: '2026-02-20T09:00:00Z', updatedAt: '2026-05-10T11:00:00Z' },
  { customerId: 'c3', tenantId: 't1', name: 'ທ. ຄຳມ່ວນ', phone: '020-8888-0003', email: 'khammouan@gmail.com', address: 'ຫຼວງພະບາງ', points: 780, totalPurchase: 2300000, purchaseCount: 7, isActive: true, createdAt: '2026-03-01T07:00:00Z', updatedAt: '2026-06-05T09:00:00Z' },
];

const schema = z.object({
  name: z.string().min(1, 'ກະລຸນາໃສ່ຊື່'),
  phone: z.string().min(8, 'ເບີໂທຕ້ອງຖືກຕ້ອງ'),
  email: z.string().email('ອີເມວບໍ່ຖືກຕ້ອງ').optional().or(z.literal('')),
  address: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const { currency } = useSettingsStore();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const filtered = MOCK.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 400));
    toast.success('ເພີ່ມລູກຄ້າສຳເລັດ');
    reset();
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3 items-center justify-between">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="ຄົ້ນຫາຊື່, ເບີໂທ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} /> ເພີ່ມລູກຄ້າ
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((c) => (
          <div key={c.customerId} className="card p-4 hover:border-brand-300 transition-colors cursor-pointer">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm">
                {c.name.charAt(0)}
              </div>
              <div className="flex items-center gap-1 text-xs text-amber-500">
                <Star size={12} fill="currentColor" />
                {c.points.toLocaleString()} pts
              </div>
            </div>
            <h3 className="font-semibold text-brand-700 text-sm mb-0.5">{c.name}</h3>
            <div className="flex items-center gap-1 text-xs text-slate-500 mb-2">
              <Phone size={12} />
              {c.phone}
            </div>
            <div className="flex justify-between text-xs pt-2 border-t border-brand-50">
              <span className="text-slate-500">ຍອດຊື້ທັງໝົດ</span>
              <span className="font-semibold text-brand-700">{formatCurrency(c.totalPurchase, currency)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">ຈຳນວນຄັ້ງ</span>
              <span className="text-slate-700">{c.purchaseCount} ຄັ້ງ</span>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="ເພີ່ມລູກຄ້າໃໝ່"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowForm(false)}>ຍົກເລີກ</Button>
            <Button form="customer-form" type="submit" loading={isSubmitting}>ເພີ່ມ</Button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Input label="ຊື່ລູກຄ້າ" required error={errors.name?.message} {...register('name')} />
          <Input label="ເບີໂທ" type="tel" placeholder="020-xxxx-xxxx" required error={errors.phone?.message} {...register('phone')} />
          <Input label="ອີເມວ" type="email" error={errors.email?.message} {...register('email')} />
          <Input label="ທີ່ຢູ່" {...register('address')} />
        </form>
      </Modal>
    </div>
  );
}
