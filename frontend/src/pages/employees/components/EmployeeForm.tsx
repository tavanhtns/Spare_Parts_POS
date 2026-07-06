import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { Employee } from '@pos/shared';

const PERMISSIONS = [
  { key: 'dashboard',        label: 'Dashboard' },
  { key: 'pos',              label: 'ໜ້າຂາຍ' },
  { key: 'salesHistory',     label: 'ປະຫວັດການຂາຍ' },
  { key: 'inventory',        label: 'ຈັດການສິນຄ້າ' },
  { key: 'purchases',        label: 'ການຊື້' },
  { key: 'receiveGoods',     label: 'ກວດເຄື່ອງເຂົ້າສາງ' },
  { key: 'suppliers',        label: 'ຜູ້ສະໜອງ' },
  { key: 'purchaseHistory',  label: 'ປະຫວັດນຳເຂົ້າ' },
  { key: 'finance',          label: 'ລາຍຮັບ-ລາຍຈ່າຍ' },
  { key: 'customers',        label: 'ລູກຄ້າ' },
  { key: 'employees',        label: 'ພະນັກງານ' },
  { key: 'barcodes',         label: 'ຈັດການບາໂຄ້ດ' },
  { key: 'settings',         label: 'ຕັ້ງຄ່າ' },
];

type PermKey = typeof PERMISSIONS[number]['key'];
const DEFAULT_PERMS: Record<PermKey, boolean> = {
  dashboard: true, pos: true, salesHistory: false,
  inventory: false, purchases: false, receiveGoods: false,
  suppliers: false, purchaseHistory: false, finance: false,
  customers: false, employees: false, barcodes: false, settings: false,
};

const schema = z.object({
  code:      z.string().min(1, 'ກະລຸນາໃສ່ລະຫັດ'),
  name:      z.string().min(1, 'ກະລຸນາໃສ່ຊື່'),
  phone:     z.string().min(8, 'ເບີໂທ 8 ຕົວເລກ').max(15),
  email:     z.string().email('ອີເມວບໍ່ຖືກຕ້ອງ').optional().or(z.literal('')),
  password:  z.string().min(6, 'ລະຫັດຜ່ານຢ່າງໜ້ອຍ 6 ຕົວ').optional().or(z.literal('')),
  position:  z.string().min(1, 'ກະລຸນາໃສ່ຕຳແໜ່ງ'),
  department: z.string().min(1, 'ກະລຸນາໃສ່ພະແນກ'),
  role:      z.enum(['SUPER_ADMIN', 'OWNER', 'ADMIN', 'CASHIER']),
  salary:    z.coerce.number().min(0),
  startDate: z.string().min(1, 'ກະລຸນາເລືອກວັນທີ'),
  status:    z.enum(['ACTIVE', 'INACTIVE', 'ON_LEAVE']),
  address:   z.string().optional(),
  note:      z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface EmployeeFormProps {
  open: boolean;
  onClose: () => void;
  employee?: Employee | null;
  onSave?: (data: any) => void;
}

const DEPARTMENTS = [
  { value: 'ຂາຍ', label: 'ຂາຍ' },
  { value: 'ສາງ', label: 'ສາງ' },
  { value: 'ການເງິນ', label: 'ການເງິນ' },
  { value: 'IT', label: 'IT' },
  { value: 'ບໍລິຫານ', label: 'ບໍລິຫານ' },
  { value: 'ອື່ນໆ', label: 'ອື່ນໆ' },
];

const ROLES = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'CASHIER',     label: 'ພະນັກງານ' },
  { value: 'ADMIN',       label: 'ຜູ້ດູແລ' },
  { value: 'OWNER',       label: 'ເຈົ້າຂອງ' },
];

const STATUSES = [
  { value: 'ACTIVE',   label: 'ເປີດໃຊ້ງານ' },
  { value: 'ON_LEAVE', label: 'ລາພັກ' },
  { value: 'INACTIVE', label: 'ປິດໃຊ້ງານ' },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0 ${checked ? 'bg-brand-500' : 'bg-slate-200'}`}
    >
      <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4.5' : 'translate-x-0.5'}`}
        style={{ transform: checked ? 'translateX(18px)' : 'translateX(2px)' }}
      />
    </button>
  );
}

export function EmployeeForm({ open, onClose, employee }: EmployeeFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [perms, setPerms] = useState<Record<PermKey, boolean>>(DEFAULT_PERMS);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'ACTIVE', role: 'CASHIER', salary: 0 },
  });

  useEffect(() => {
    if (open) {
      if (employee) {
        reset({
          code: employee.code,
          name: employee.name,
          phone: employee.phone,
          email: employee.email ?? '',
          password: '',
          position: employee.position,
          department: employee.department,
          role: 'CASHIER',
          salary: employee.salary,
          startDate: employee.startDate,
          status: employee.status,
          address: employee.address ?? '',
          note: employee.note ?? '',
        });
      } else {
        reset({ status: 'ACTIVE', role: 'CASHIER', salary: 0, startDate: new Date().toISOString().slice(0, 10) });
        setPerms(DEFAULT_PERMS);
      }
    }
  }, [open, employee, reset]);

  const onSubmit = async (_data: FormData) => {
    await new Promise((r) => setTimeout(r, 500));
    toast.success(employee ? 'ອັບເດດຂໍ້ມູນພະນັກງານສຳເລັດ' : 'ເພີ່ມພະນັກງານສຳເລັດ');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={employee ? 'ແກ້ໄຂຂໍ້ມູນພະນັກງານ' : 'ເພີ່ມພະນັກງານໃໝ່'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>ຍົກເລີກ</Button>
          <Button form="employee-form" type="submit" loading={isSubmitting}>
            ບັນທຶກ
          </Button>
        </>
      }
    >
      <form id="employee-form" onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        {/* Row 1: code + status */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="ລະຫັດພະນັກງານ"
            placeholder="EMP-001"
            required
            error={errors.code?.message}
            {...register('code')}
            disabled={!!employee}
          />
          <Select
            label="ສະຖານະ"
            options={STATUSES}
            required
            error={errors.status?.message}
            {...register('status')}
          />
        </div>

        {/* name */}
        <Input
          label="ຊື່ - ນາມສະກຸນ"
          placeholder="ທ. ສົມສາກ ພົມມະວົງ"
          required
          error={errors.name?.message}
          {...register('name')}
        />

        {/* email */}
        <Input
          label="ອີເມວ"
          type="email"
          placeholder="name@email.com"
          error={errors.email?.message}
          {...register('email')}
        />

        {/* phone */}
        <Input
          label="ເບີໂທ (8 ຕົວເລກ)"
          type="tel"
          placeholder="ຕົວຢ່າງ 8 ໂຕ ເຊັ່ນ 12345678"
          required
          error={errors.phone?.message}
          {...register('phone')}
        />

        {/* password */}
        <div>
          <label className="label">ລະຫັດຜ່ານ{!employee && ' *'}</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="ລະຫັດຜ່ານສຳລັບເຂົ້າໃຊ້ງານ"
              className={cn('input-field pr-10', errors.password && 'border-red-400')}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
        </div>

        {/* role + department */}
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="ບົດບາດ"
            options={ROLES}
            required
            error={errors.role?.message}
            disabled
            {...register('role')}
          />
          <Select
            label="ພະແນກ"
            options={DEPARTMENTS}
            placeholder="ເລືອກພະແນກ"
            required
            error={errors.department?.message}
            {...register('department')}
          />
        </div>

        {/* position + salary */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="ຕຳແໜ່ງ"
            placeholder="ພະນັກງານຂາຍ"
            required
            error={errors.position?.message}
            {...register('position')}
          />
          <Input
            label="ເງິນເດືອນ (ກີບ)"
            type="number"
            min={0}
            placeholder="0"
            error={errors.salary?.message}
            {...register('salary')}
          />
        </div>

        {/* startDate + address */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="ວັນທີເລີ່ມວຽກ"
            type="date"
            required
            error={errors.startDate?.message}
            {...register('startDate')}
          />
          <Input
            label="ທີ່ຢູ່"
            placeholder="ບ້ານ, ເມືອງ, ແຂວງ"
            {...register('address')}
          />
        </div>

        {/* Permissions */}
        <div className="border border-brand-100 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-brand-600" />
            <p className="text-sm font-semibold text-brand-700">ສິດເຂົ້າເຖິງ <span className="text-red-500">*</span></p>
          </div>
          <div className="space-y-0 divide-y divide-brand-50">
            {PERMISSIONS.map(p => (
              <div key={p.key} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-300 flex-shrink-0" />
                  <p className="text-sm text-slate-600">{p.label}</p>
                </div>
                <Toggle
                  checked={perms[p.key]}
                  onChange={v => setPerms(prev => ({ ...prev, [p.key]: v }))}
                />
              </div>
            ))}
          </div>
        </div>

        {/* note */}
        <div>
          <label className="label">ໝາຍເຫດ</label>
          <textarea
            rows={2}
            placeholder="ຂໍ້ມູນເພີ່ມເຕີມ..."
            className="input-field resize-none"
            {...register('note')}
          />
        </div>
      </form>
    </Modal>
  );
}
