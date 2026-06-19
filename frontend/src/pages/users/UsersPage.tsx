import { useState } from 'react';
import { Plus, Shield } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { formatDateTime } from '@/lib/formatters';
import type { User, Role } from '@pos/shared';

const ROLE_LABELS: Record<Role, string> = {
  OWNER: 'ເຈົ້າຂອງ',
  MANAGER: 'ຜູ້ຈັດການ',
  CASHIER: 'ພະນັກງານຂາຍ',
  STOCK: 'ພະນັກງານສາງ',
};

const ROLE_VARIANT: Record<Role, 'default' | 'success' | 'info' | 'warning'> = {
  OWNER: 'default',
  MANAGER: 'success',
  CASHIER: 'info',
  STOCK: 'warning',
};

const MOCK_USERS: User[] = [
  { userId: 'u1', tenantId: 't1', email: 'admin@pos.com', name: 'Admin User', role: 'OWNER', isActive: true, lastLoginAt: '2026-06-19T08:00:00Z', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-06-19T08:00:00Z' },
  { userId: 'u2', tenantId: 't1', email: 'manager@pos.com', name: 'ທ. ສົມພອນ', role: 'MANAGER', isActive: true, lastLoginAt: '2026-06-18T17:00:00Z', createdAt: '2026-01-15T00:00:00Z', updatedAt: '2026-06-18T17:00:00Z' },
  { userId: 'u3', tenantId: 't1', email: 'cashier1@pos.com', name: 'ນ. ບຸນມີ', role: 'CASHIER', isActive: true, lastLoginAt: '2026-06-19T07:30:00Z', createdAt: '2026-02-01T00:00:00Z', updatedAt: '2026-06-19T07:30:00Z' },
  { userId: 'u4', tenantId: 't1', email: 'stock@pos.com', name: 'ທ. ຄຳໄລ', role: 'STOCK', isActive: false, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-05-01T00:00:00Z' },
];

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email('ອີເມວບໍ່ຖືກຕ້ອງ'),
  role: z.enum(['OWNER', 'MANAGER', 'CASHIER', 'STOCK']),
  password: z.string().min(8, 'ລະຫັດຜ່ານຕ້ອງ 8+ ຕົວ'),
});

type FormData = z.infer<typeof schema>;

export default function UsersPage() {
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'CASHIER' },
  });

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 400));
    toast.success('ເພີ່ມຜູ້ໃຊ້ສຳເລັດ');
    reset();
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <Shield size={16} />
          ຈັດການຜູ້ໃຊ້ & ສິດທິ
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} /> ເພີ່ມຜູ້ໃຊ້
        </Button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-100">
              <th className="text-left text-xs font-medium text-slate-500 p-3">ຊື່</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ອີເມວ</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ສິດທິ</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ເຂົ້າລ່າສຸດ</th>
              <th className="text-left text-xs font-medium text-slate-500 p-3">ສະຖານະ</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_USERS.map((u) => (
              <tr key={u.userId} className="border-b border-brand-50 hover:bg-brand-50/50 transition-colors">
                <td className="p-3 font-medium text-slate-700">{u.name}</td>
                <td className="p-3 text-xs text-slate-500">{u.email}</td>
                <td className="p-3">
                  <Badge variant={ROLE_VARIANT[u.role]}>{ROLE_LABELS[u.role]}</Badge>
                </td>
                <td className="p-3 text-xs text-slate-500">
                  {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : '—'}
                </td>
                <td className="p-3">
                  <Badge variant={u.isActive ? 'success' : 'danger'}>
                    {u.isActive ? 'ໃຊ້ງານ' : 'ປິດ'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title="ເພີ່ມຜູ້ໃຊ້ໃໝ່"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowForm(false)}>ຍົກເລີກ</Button>
            <Button form="user-form" type="submit" loading={isSubmitting}>ເພີ່ມ</Button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Input label="ຊື່ - ນາມສະກຸນ" required error={errors.name?.message} {...register('name')} />
          <Input label="ອີເມວ" type="email" required error={errors.email?.message} {...register('email')} />
          <Select
            label="ສິດທິ"
            required
            error={errors.role?.message}
            options={[
              { value: 'MANAGER', label: 'ຜູ້ຈັດການ' },
              { value: 'CASHIER', label: 'ພະນັກງານຂາຍ' },
              { value: 'STOCK', label: 'ພະນັກງານສາງ' },
            ]}
            {...register('role')}
          />
          <Input label="ລະຫັດຜ່ານ" type="password" required error={errors.password?.message} {...register('password')} />
        </form>
      </Modal>
    </div>
  );
}
