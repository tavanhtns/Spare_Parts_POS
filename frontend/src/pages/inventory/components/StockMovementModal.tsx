import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import type { Product } from '@pos/shared';

const schema = z.object({
  type: z.enum(['IN', 'OUT', 'ADJUST']),
  qty: z.coerce.number().min(1, 'ຈຳນວນຕ້ອງຫຼາຍກວ່າ 0'),
  note: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface StockMovementModalProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
}

const TYPES = [
  { value: 'IN', label: 'ຮັບສິນຄ້າ (IN)' },
  { value: 'OUT', label: 'ຈ່າຍສິນຄ້າ (OUT)' },
  { value: 'ADJUST', label: 'ປັບສາງ (ADJUST)' },
];

export function StockMovementModal({ open, onClose, product }: StockMovementModalProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'IN', qty: 1 },
  });

  const onSubmit = async (data: FormData) => {
    await new Promise((r) => setTimeout(r, 400));
    toast.success(`ບັນທຶກການຍ້າຍສາງສຳເລັດ: ${data.type} ${data.qty} ${product?.unit}`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`ຍ້າຍສາງ: ${product?.name ?? ''}`}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>ຍົກເລີກ</Button>
          <Button form="stock-form" type="submit" loading={isSubmitting}>ບັນທຶກ</Button>
        </>
      }
    >
      <form id="stock-form" onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="bg-brand-50 p-3 rounded-xl text-sm">
          <p className="font-medium text-brand-700">{product?.name}</p>
          <p className="text-slate-500">ສາງປັດຈຸບັນ: <strong>{product?.currentStock}</strong> {product?.unit}</p>
        </div>
        <Select label="ປະເພດ" options={TYPES} required error={errors.type?.message} {...register('type')} />
        <Input label="ຈຳນວນ" type="number" min={1} required error={errors.qty?.message} {...register('qty')} />
        <Input label="ໝາຍເຫດ" placeholder="ເຫດຜົນການຍ້າຍສາງ..." {...register('note')} />
      </form>
    </Modal>
  );
}
