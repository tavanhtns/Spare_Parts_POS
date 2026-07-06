import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';
import type { User } from '@pos/shared';

const DEMO_ACCOUNTS = [
  { role: 'OWNER'   as User['role'], name: 'ທ. ເຈົ້າຂອງ',  email: 'owner@pos.com' },
  { role: 'ADMIN'   as User['role'], name: 'Admin User',    email: 'admin@pos.com' },
  { role: 'CASHIER' as User['role'], name: 'ທ. ພະນັກງານ',  email: 'staff@pos.com' },
];

const SUPER_ADMIN = { email: 'superadmin@systory.info', password: 'admin123', name: 'Supervisor' };

const schema = z.object({
  email: z.string().email('ອີເມວບໍ່ຖືກຕ້ອງ'),
  password: z.string().min(6, 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ'),
});

type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 800));

      const emailInput = data.email.trim().toLowerCase();

      // Super Admin login
      if (emailInput === SUPER_ADMIN.email && data.password === SUPER_ADMIN.password) {
        const mockUser: User = {
          userId: 'usr_superadmin',
          tenantId: 'system',
          email: 'superadmin@system',
          name: SUPER_ADMIN.name,
          role: 'OWNER',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setAuth(mockUser, 'mock_super_token');
        navigate('/super-admin');
        return;
      }

      // Regular user login
      const match = DEMO_ACCOUNTS.find((a) => a.email === emailInput);
      if (match && data.password === 'admin123') {
        const mockUser: User = {
          userId: `usr_${match.role.toLowerCase()}`,
          tenantId: 'tenant_001',
          email: data.email,
          name: match.name,
          role: match.role,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setAuth(mockUser, 'mock_jwt_token');
        navigate('/dashboard');
      } else {
        toast.error('ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-sm p-8">
        {/* Logo */}
        <div className="flex flex-col items-center mb-7">
          <div className="w-14 h-14 bg-brand-700 rounded-2xl flex items-center justify-center mb-3">
            <Wrench size={28} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-brand-700">Systory Spare Parts POS</h1>
          <p className="text-sm text-slate-500 mt-1">ເຂົ້າສູ່ລະບົບ</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="ອີເມວ"
            type="email"
            placeholder="admin@pos.com"
            error={errors.email?.message}
            required
            {...register('email')}
          />

          <Input
            label="ລະຫັດຜ່ານ"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            error={errors.password?.message}
            required
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            {...register('password')}
          />

          <Button type="submit" loading={loading} className="w-full mt-2">
            ເຂົ້າສູ່ລະບົບ
          </Button>
        </form>

        <p className="text-xs text-center text-slate-400 mt-5">
          ລະຫັດຜ່ານ demo: <span className="font-mono">admin123</span>
        </p>
      </div>
    </div>
  );
}
