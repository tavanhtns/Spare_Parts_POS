import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ImagePlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { GearTypeSelect } from './GearTypeSelect';
import { CategorySelect } from './CategorySelect';
import { UnitSelect } from './UnitSelect';
import { getPartImage } from '@/lib/partImages';
import type { Product } from '@pos/shared';

const schema = z.object({
  sku:              z.string().min(1, 'ກະລຸນາໃສ່ລະຫັດ SKU'),
  partsNumber:      z.string().optional(),
  barcode:          z.string().optional(),
  name:             z.string().min(1, 'ກະລຸນາໃສ່ຊື່ສິນຄ້າ'),
  brand:            z.string().min(1, 'ກະລຸນາໃສ່ຍີ່ຫໍ້'),
  compatibleModels: z.string().optional(),
  spec:             z.string().optional(),
  yearRange:        z.string().optional(),
  vehicleType:      z.string().optional(),
  categoryId:       z.string().min(1, 'ກະລຸນາເລືອກໝວດ'),
  unit:             z.string().min(1, 'ກະລຸນາໃສ່ໜ່ວຍນັບ'),
  minStock:         z.coerce.number().min(0),
  currentStock:     z.coerce.number().min(0),
  salePrice:        z.coerce.number().min(1, 'ລາຄາຕ້ອງຫຼາຍກວ່າ 0'),
  costPrice:        z.coerce.number().min(0),
});

type FormData = z.infer<typeof schema>;

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
  onSave?: (data: FormData) => void;
}



export function ProductForm({ open, onClose, product, onSave }: ProductFormProps) {
  const { register, handleSubmit, reset, control, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (open) {
      setImagePreview((product as any)?.imageUrl ?? '');
      if (product) {
        const p = product as any;
        reset({
          sku:              product.sku,
          partsNumber:      p.partsNumber ?? '',
          barcode:          product.barcode ?? '',
          name:             product.name,
          brand:            product.brand,
          compatibleModels: product.compatibleModels?.join(', ') ?? '',
          spec:             p.spec ?? '',
          yearRange:        p.yearRange ?? '',
          vehicleType:      p.vehicleType ?? '',
          categoryId:       product.categoryId,
          unit:             product.unit,
          minStock:         product.minStock,
          currentStock:     product.currentStock,
          salePrice:        product.salePrice,
          costPrice:        product.costPrice,
        });
      } else {
        reset({ costPrice: 0, salePrice: 0, minStock: 5, currentStock: 0 });
      }
    }
  }, [open, product, reset]);

  const watchedSku  = watch('sku') ?? '';
  const watchedCost = watch('costPrice') ?? 0;
  const watchedSale = watch('salePrice') ?? 0;
  const profit = Number(watchedSale) - Number(watchedCost);

  const onSubmit = async (data: FormData) => {
    await new Promise((r) => setTimeout(r, 500));
    onSave?.(data);
    toast.success(product ? 'ອັບເດດສິນຄ້າສຳເລັດ' : 'ເພີ່ມສິນຄ້າສຳເລັດ');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'ແກ້ໄຂສິນຄ້າ' : 'ເພີ່ມສິນຄ້າໃໝ່'}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>ຍົກເລີກ</Button>
          <Button form="product-form" type="submit" loading={isSubmitting}>
            {product ? 'ບັນທຶກການແກ້ໄຂ' : 'ເພີ່ມສິນຄ້າ'}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* Row 1: Image picker + SKU | Parts Number | Barcode */}
        <div className="flex gap-4 items-start">
          {/* Image picker */}
          <div className="flex-shrink-0">
            <label className="label">ຮູບສິນຄ້າ</label>
            <div className="relative group">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-24 h-24 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50 flex items-center justify-center overflow-hidden hover:border-brand-400 hover:bg-brand-100 transition-colors"
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                    <div className="w-14 h-14">{getPartImage(watchedSku || 'X')}</div>
                  </div>
                )}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                  <ImagePlus size={20} className="text-white" />
                </div>
              </button>
              {imagePreview && (
                <button
                  type="button"
                  onClick={() => { setImagePreview(''); if (fileRef.current) fileRef.current.value = ''; }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                >
                  <X size={11} />
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </div>

          {/* SKU | Parts Number | Barcode */}
          <div className="flex-1 grid grid-cols-3 gap-3">
            <Input label="ສະຫັດສິນຄ້າ (SKU)" placeholder="OIL-10W40" required
              error={errors.sku?.message} {...register('sku')} disabled={!!product} />
            <Input label="Parts Number" placeholder="12345-001-000" {...register('partsNumber')} />
            <Input label="ບາໂຄດ" placeholder="8850000123456" {...register('barcode')} />
          </div>
        </div>

        {/* Row 2: ຊື່ສິນຄ້າ + ໝວດໝູ່ */}
        <div className="grid grid-cols-2 gap-3">
          <Input label="ຊື່ສິນຄ້າ" placeholder="ນໍ້າມັນ 10W40 1L" required
            error={errors.name?.message} {...register('name')} />
          <div>
            <label className="label">ໝວດໝູ່ <span className="text-red-500">*</span></label>
            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => (
                <CategorySelect value={field.value} onChange={field.onChange} />
              )}
            />
            {errors.categoryId && <p className="text-xs text-red-500 mt-1">{errors.categoryId.message}</p>}
          </div>
        </div>

        {/* Row 3: ຍີ່ຫໍ້ | ລຸ້ນທີ່ໃຊ້ໄດ້ */}
        <div className="grid grid-cols-2 gap-3">
          <Input label="ຍີ່ຫໍ້ (Brand)" placeholder="Castrol" required
            error={errors.brand?.message} {...register('brand')} />
          <Input label="ລຸ້ນທີ່ໃຊ້ໄດ້" placeholder="Honda Wave, Yamaha Fino..." {...register('compatibleModels')} />
        </div>

        {/* Row 4: Spec | ລັດປີ | ປະເພດລົດ */}
        <div className="grid grid-cols-3 gap-3">
          <Input label="Spec" placeholder="1.5L, 15W-50..." {...register('spec')} />
          <Input label="ລັດປີ" placeholder="2015-2023" {...register('yearRange')} />
          <div>
            <label className="label">ປະເພດເກຍ</label>
            <Controller
              name="vehicleType"
              control={control}
              render={({ field }) => (
                <GearTypeSelect
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </div>

        {/* Row 5: ຫົວໜ່ວຍ | ເຕືອນສະຕ໋ອກ | ລາຄາຊື້ | ລາຄາຂາຍ | ກຳໄລ */}
        <div className="grid grid-cols-5 gap-3">
          <div>
            <label className="label">ຫົວໜ່ວຍ <span className="text-red-500">*</span></label>
            <Controller name="unit" control={control}
              render={({ field }) => <UnitSelect value={field.value} onChange={field.onChange} />} />
            {errors.unit && <p className="text-xs text-red-500 mt-1">{errors.unit.message}</p>}
          </div>
          <Input label="ເຕືອນສະຕ໋ອກ" type="number" placeholder="5"
            error={errors.minStock?.message} {...register('minStock')} />

          <Controller
            name="costPrice"
            control={control}
            render={({ field }) => {
              const display = field.value ? Number(field.value).toLocaleString('lo-LA') : '';
              return (
                <div>
                  <label className="label">ລາຄາຊື້</label>
                  <input
                    inputMode="numeric"
                    placeholder="0"
                    value={display}
                    onChange={e => {
                      const raw = e.target.value.replace(/[^0-9]/g, '');
                      field.onChange(raw ? Number(raw) : 0);
                    }}
                    className="input-field"
                  />
                  {errors.costPrice && <p className="text-xs text-red-500 mt-1">{errors.costPrice.message}</p>}
                </div>
              );
            }}
          />

          <Controller
            name="salePrice"
            control={control}
            render={({ field }) => {
              const display = field.value ? Number(field.value).toLocaleString('lo-LA') : '';
              return (
                <div>
                  <label className="label">ລາຄາຂາຍ <span className="text-red-500">*</span></label>
                  <input
                    inputMode="numeric"
                    placeholder="0"
                    value={display}
                    onChange={e => {
                      const raw = e.target.value.replace(/[^0-9]/g, '');
                      field.onChange(raw ? Number(raw) : 0);
                    }}
                    className="input-field"
                  />
                  {errors.salePrice && <p className="text-xs text-red-500 mt-1">{errors.salePrice.message}</p>}
                </div>
              );
            }}
          />

          {/* ກຳໄລ — read-only */}
          <div>
            <label className="label">ກຳໄລ</label>
            <div className={`input-field flex items-center font-semibold ${profit >= 0 ? 'text-emerald-600' : 'text-red-500'} bg-slate-50 cursor-default`}>
              {profit >= 0 ? '+' : ''}{profit.toLocaleString('lo-LA')}
            </div>
          </div>
        </div>

      </form>
    </Modal>
  );
}
