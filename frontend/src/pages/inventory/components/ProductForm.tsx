import { useEffect } from 'react';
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
  sku: z.string().min(1, 'ກະລຸນາໃສ່ລະຫັດ SKU'),
  name: z.string().min(1, 'ກະລຸນາໃສ່ຊື່ສິນຄ້າ'),
  brand: z.string().min(1, 'ກະລຸນາໃສ່ຍີ່ຫໍ້'),
  categoryId: z.string().min(1, 'ກະລຸນາເລືອກໝວດ'),
  unit: z.string().min(1, 'ກະລຸນາໃສ່ໜ່ວຍນັບ'),
  barcode: z.string().optional(),
  costPrice: z.coerce.number().min(0),
  salePrice: z.coerce.number().min(1, 'ລາຄາຕ້ອງຫຼາຍກວ່າ 0'),
  minStock: z.coerce.number().min(0),
  compatibleModels: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}

const CATEGORIES = [
  { value: 'c1', label: 'ນໍ້າມັນ' },
  { value: 'c2', label: 'ກ່ອງກອງ' },
  { value: 'c3', label: 'ເບຣກ' },
  { value: 'c4', label: 'ຈູດໄຟ' },
  { value: 'c5', label: 'ສາຍພານ' },
  { value: 'c6', label: 'ໄຟ' },
  { value: 'c7', label: 'ອື່ນໆ' },
];

const UNITS = [
  { value: 'ອັນ', label: 'ອັນ' },
  { value: 'ຊຸດ', label: 'ຊຸດ' },
  { value: 'ຂວດ', label: 'ຂວດ' },
  { value: 'ເສັ້ນ', label: 'ເສັ້ນ' },
  { value: 'ກ່ອງ', label: 'ກ່ອງ' },
  { value: 'ລິດ', label: 'ລິດ' },
  { value: 'ກິໂລ', label: 'ກິໂລ' },
];

export function ProductForm({ open, onClose, product }: ProductFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (product) {
      reset({
        sku: product.sku,
        name: product.name,
        brand: product.brand,
        categoryId: product.categoryId,
        unit: product.unit,
        barcode: product.barcode ?? '',
        costPrice: product.costPrice,
        salePrice: product.salePrice,
        minStock: product.minStock,
        compatibleModels: product.compatibleModels?.join(', ') ?? '',
      });
    } else {
      reset({ costPrice: 0, salePrice: 0, minStock: 5 });
    }
  }, [product, reset, open]);

  const onSubmit = async (data: FormData) => {
    await new Promise((r) => setTimeout(r, 500));
    toast.success(product ? 'ອັບເດດສິນຄ້າສຳເລັດ' : 'ເພີ່ມສິນຄ້າສຳເລັດ');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'ແກ້ໄຂສິນຄ້າ' : 'ເພີ່ມສິນຄ້າໃໝ່'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>ຍົກເລີກ</Button>
          <Button form="product-form" type="submit" loading={isSubmitting}>
            {product ? 'ບັນທຶກການແກ້ໄຂ' : 'ເພີ່ມສິນຄ້າ'}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Input label="SKU" placeholder="OIL-10W40" required error={errors.sku?.message} {...register('sku')} disabled={!!product} />
          <Input label="ບາໂຄດ" placeholder="8850000123456" {...register('barcode')} />
        </div>
        <Input label="ຊື່ສິນຄ້າ" placeholder="ນໍ້າມັນ 10W40 1L" required error={errors.name?.message} {...register('name')} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="ຍີ່ຫໍ້ (Brand)" placeholder="Castrol" required error={errors.brand?.message} {...register('brand')} />
          <Select label="ໝວດໝູ່" options={CATEGORIES} placeholder="ເລືອກໝວດ" required error={errors.categoryId?.message} {...register('categoryId')} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Select label="ໜ່ວຍນັບ" options={UNITS} required error={errors.unit?.message} {...register('unit')} />
          <Input label="ລາຄາຊື້" type="number" placeholder="0" error={errors.costPrice?.message} {...register('costPrice')} />
          <Input label="ລາຄາຂາຍ" type="number" placeholder="0" required error={errors.salePrice?.message} {...register('salePrice')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="ສາງຕ່ຳສຸດ" type="number" placeholder="5" error={errors.minStock?.message} {...register('minStock')} />
          <Input label="ລຸ່ນລົດທີ່ຮອງຮັບ" placeholder="Honda, Yamaha, Suzuki" {...register('compatibleModels')} />
        </div>
      </form>
    </Modal>
  );
}
